export class FamilyError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const unavailable = () => new FamilyError(409, "Permintaan atau dompet ini perlu disemak. Tiada potongan baharu disahkan.");
const lowBalance = () => new FamilyError(409, "Syiling tidak mencukupi untuk ganjaran ini.");
export const validCost = cost => Number.isSafeInteger(cost) && cost > 0;
const journal = wallet => {
  if (wallet?.family_journal == null) return [];
  const rows = JSON.parse(wallet.family_journal);
  if (!Array.isArray(rows)) throw unavailable();
  return rows;
};
async function getWallet(db, student) {
  const rows = await db.Wallet.filter({ student_id: student }, "created_date", 2);
  if (rows.length !== 1 || !Number.isSafeInteger(rows[0]?.balance) || rows[0].balance < 0) throw unavailable();
  return rows[0];
}
async function compare(entity, filter, change) {
  const result = await entity.updateMany(filter, { $set: change });
  if (result?.success !== true || ![0, 1].includes(result.updated)) throw unavailable();
  return result.updated === 1;
}
export async function newFamilyRequest(db, { student, reward, parent, submission }) {
  const filter = { student_id: student, reward_id: reward.id, family_parent_id: parent };
  const replay = (await db.RewardRequest.filter({ ...filter, family_submission: submission }, "created_date", 1))[0];
  if (replay) return replay;
  if (reward.student_id !== student || reward.parent_id !== parent || reward.status !== "active" || !validCost(reward.coin_cost)) {
    throw new FamilyError(409, "Ganjaran ini tidak lagi tersedia.");
  }
  const pending = await db.RewardRequest.filter({ student_id: student, status: "pending" }, "-created_date", 100);
  if (pending.some(row => row.reward_id === reward.id)) throw new FamilyError(409, "Permintaan ganjaran ini sedang menunggu jawapan.");
  const wallet = await getWallet(db, student);
  const debited = new Set(journal(wallet).map(row => row.reference_id));
  const reserved = pending.reduce((amount, req) => amount + (!debited.has(req.id) && validCost(req.coin_cost) ? req.coin_cost : 0), 0);
  if (wallet.balance - reserved < reward.coin_cost) throw lowBalance();
  return db.RewardRequest.create({
    ...filter, reward_title: reward.title, coin_cost: reward.coin_cost, status: "pending",
    family_submission: submission, family_approval_started: false, family_parent_read: false, family_child_read: false,
  });
}
export async function decideFamilyReward(db, request, parent, action, note, now = new Date().toISOString()) {
  const requests = db.RewardRequest;
  const exact = { id: request.id, student_id: request.student_id, family_parent_id: parent };
  if (request.family_parent_id !== parent || !request.family_submission || !validCost(request.coin_cost)) throw unavailable();
  const desired = action === "approve" ? "approved" : "rejected";
  const result = { success: true, status: desired };
  if (request.status === desired) return result;
  if (request.status !== "pending") throw new FamilyError(409, "Permintaan ini sudah diputuskan.");
  if (action === "reject") {
    const saved = await compare(requests, { ...exact, status: "pending", family_approval_started: false }, {
      status: "rejected", family_decided_at: now, family_parent_read: true, parent_response_message: note,
    });
    if (saved || (await requests.get(request.id)).status === "rejected") return result;
    throw new FamilyError(409, "Kelulusan sedang diproses. Muat semula permintaan ini.");
  }

  const studentId = request.student_id;
  if (!request.family_approval_started) {
    const before = await getWallet(db, studentId);
    if (before.balance < request.coin_cost) throw lowBalance();
    const reward = await db.Reward.get(request.reward_id);
    if (reward.status !== "active" || reward.parent_id !== parent || reward.student_id !== studentId) {
      throw new FamilyError(409, "Ganjaran sudah disembunyikan. Permintaan ini boleh ditolak.");
    }
    const started = await compare(requests, { ...exact, status: "pending", family_approval_started: false }, {
      family_approval_started: true, parent_response_message: note, family_parent_read: true,
    });
    if (!started) {
      const current = await requests.get(request.id);
      if (current.status === "approved") return result;
      if (current.status !== "pending" || !current.family_approval_started) throw unavailable();
    }
  }

  // The debit and its receipt are committed by ONE conditional write of ONE wallet.
  // A retry after a timeout can find that receipt and complete the decision without charging again.
  let receipt;
  for (let attempt = 0; attempt < 5; attempt++) {
    const wallet = await getWallet(db, studentId);
    const rows = journal(wallet);
    receipt = rows.find(row => row.reference_id === request.id);
    if (receipt) break;
    if (wallet.balance < request.coin_cost) throw lowBalance();
    const entry = { reference_id: request.id, amount: request.coin_cost, reason: "Ganjaran keluarga: " + request.reward_title, created_date: now };
    const saved = await compare(db.Wallet, {
      id: wallet.id, student_id: studentId, balance: wallet.balance,
      family_journal: wallet.family_journal === undefined ? { $exists: false } : wallet.family_journal,
    }, { balance: wallet.balance - entry.amount, family_journal: JSON.stringify([entry, ...rows]) });
    if (saved) { receipt = entry; break; }
  }
  if (!receipt || receipt.amount !== request.coin_cost || !receipt.created_date) throw unavailable();
  const completed = await compare(requests, { ...exact, status: "pending", family_approval_started: true }, {
    status: "approved", family_decided_at: receipt.created_date,
  });
  if (completed || (await requests.get(request.id)).status === "approved") return result;
  throw unavailable();
}
export function familyPaidRequestIds(wallet) { return new Set(journal(wallet).map(row => row.reference_id)); }
export function familyTransactions(wallet, legacy) {
  const present = new Set(legacy.filter(row => row.type === "spend").map(row => row.reference_id));
  const entries = journal(wallet).filter(row => !present.has(row.reference_id)).map(row => ({
    ...row, id: "family-" + row.reference_id, type: "spend",
  }));
  return [...entries, ...legacy].sort((a,b) => String(b.created_date || "").localeCompare(String(a.created_date || ""))).slice(0,50);
}
export function familyNotice(row, forParent) {
  if (!row.family_parent_id || (!forParent && !["approved","rejected"].includes(row.status))) return null;
  const approved = row.status === "approved";
  return {
    id: "family-" + row.id, reference_id: row.id, read: forParent ? !!row.family_parent_read : !!row.family_child_read,
    created_date: forParent ? row.created_date : row.family_decided_at,
    type: forParent ? "reward_requested" : approved ? "reward_approved" : "reward_rejected",
    title: forParent ? "Permintaan Ganjaran Keluarga" : approved ? "Ganjaran Diluluskan" : "Ganjaran Ditolak",
    message: forParent ? (row._student_name || "Anak anda") + ' meminta "' + row.reward_title + '" (' + row.coin_cost + " syiling)." :
      '"' + row.reward_title + '" ' + (approved ? "diluluskan. " + row.coin_cost + " syiling ditolak." : "tidak diluluskan. Tiada syiling ditolak.") +
      (row.parent_response_message ? " Catatan: " + row.parent_response_message : ""),
  };
}
