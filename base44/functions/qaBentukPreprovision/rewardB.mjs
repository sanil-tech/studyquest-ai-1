import { FIRST_MISSION_BADGE, hasFirstMissionBadge } from "../../shared/firstMissionBadge.mjs";

export const SUBTOPIC_CORE_REWARD = Object.freeze({ xp: 15, coins: 5 });

const lockByPupil = new Map();

async function incrementWallet(db, current, studentId, coins) {
  const result = await db.Wallet.updateMany({ id: current.id, student_id: studentId }, { $inc: { balance: coins } });
  if (result?.success !== true || result.updated !== 1) throw Error("Baki belum disahkan.");
  return db.Wallet.get(current.id);
}

export async function withSubtopicPupilLock(studentId, work) {
  let unlock;
  const wait = lockByPupil.get(studentId) ?? Promise.resolve();
  const gate = new Promise((resolve) => { unlock = resolve; });
  const tail = wait.then(() => gate);
  lockByPupil.set(studentId, tail);
  await wait;

  try {
    return await work();
  } finally {
    unlock();
    if (lockByPupil.get(studentId) === tail) lockByPupil.delete(studentId);
  }
}

/** Only callable after the route has verified the pupil, lesson and all five core answers. */
export async function finishValidatedSubtopic({ db, studentId, lessonId, sp, title, requireAtomicClaim = false, confirmCompletion = false }) {
  return withSubtopicPupilLock(studentId, async () => {
    const rows = await db.LessonProgress.filter({ student_id: studentId, lesson_id: lessonId });
    const completed = rows.find((row) => row.completion_status === "completed");
    if (completed) {
      const status = ["processing", "needs_review"].includes(completed.completion_reward_state) ? "pending_review" : "already_completed";
      return { success: true, completed: true, reward: { status, xp: 0, coins: 0 } };
    }

    // Never assume transient reads returned zero. Read balances before changing them.
    const [wallets, progresses, pastCompletions] = await Promise.all([
      db.Wallet.filter({ student_id: studentId }),
      db.Progress.filter({ student_id: studentId }),
      db.LessonProgress.filter({ student_id: studentId, completion_status: "completed" }, "completed_at", 1).catch(() => null),
    ]);
    if (wallets.length > 1 || progresses.length > 1) throw new Error("Rekod ganjaran tidak tunggal.");

    if (requireAtomicClaim) {
      const row = rows[0];
      if (rows.length !== 1 || !row?.id || row.completion_status !== "in_progress") throw Error("Rekod misi belum dapat disahkan.");
      const claim = await db.LessonProgress.updateMany(
        { id: row.id, student_id: studentId, lesson_id: lessonId, completion_status: "in_progress", completion_reward_state: null },
        { $set: { completion_reward_state: "processing" } },
      );
      if (claim?.success !== true || claim.updated !== 1) throw Error("Ganjaran sedang disemak.");
    }

    const firstMission = Array.isArray(pastCompletions) && !hasFirstMissionBadge(progresses[0], pastCompletions);
    const patch = {
      completion_status: "completed",
      completed_at: new Date().toISOString(),
      completion_reward_state: "processing",
    };
    const progress = rows[0]
      ? await db.LessonProgress.update(rows[0].id, patch)
      : await db.LessonProgress.create({ student_id: studentId, lesson_id: lessonId, sp_code: sp, ...patch });
    if (!progress?.id) throw new Error("Simpanan kemajuan belum disahkan.");
    if (confirmCompletion) {
      const confirmed=await db.LessonProgress.filter({student_id:studentId,lesson_id:lessonId},undefined,2);
      if(!Array.isArray(confirmed)||confirmed.length!==1||confirmed[0]?.id!==progress.id||
         confirmed[0]?.student_id!==studentId||confirmed[0]?.lesson_id!==lessonId||confirmed[0]?.completion_status!=="completed")
        throw new Error("Simpanan kemajuan belum disahkan.");
    }
    if (progress.completion_reward_state !== "processing") {
      return { success: true, completed: true, reward: { status: "pending_review", xp: 0, coins: 0 } };
    }

    const { xp, coins } = SUBTOPIC_CORE_REWARD;
    const reference_id = "subtopic-core:" + progress.id;
    try {
      const oldXp = progresses[0];
      const total_xp = Number(oldXp?.total_xp || 0) + xp;
      const level = Math.max(oldXp?.level || 1, Math.floor(total_xp / 200) + 1);
      const xpPatch = { total_xp, level, first_mission_completed: true };
      const xpRow = oldXp
        ? await db.Progress.update(oldXp.id, xpPatch)
        : await db.Progress.create({ student_id: studentId, ...xpPatch });
      if (!xpRow?.id) throw new Error("XP belum disahkan.");

      const oldWallet = wallets[0];
      const balance = Number(oldWallet?.balance || 0) + coins;
      const wallet = oldWallet
        ? await incrementWallet(db, oldWallet, studentId, coins)
        : await db.Wallet.create({ student_id: studentId, balance });
      if (!wallet?.id) throw new Error("Baki belum disahkan.");

      const ledger = await db.CoinTransaction.create({
        student_id: studentId, type: "earn", amount: coins, reference_id,
        reason: "Tamat subtopik: " + title,
      });
      if (!ledger?.id) throw new Error("Transaksi belum disahkan.");
      const done = await db.LessonProgress.update(progress.id, { completion_reward_state: "settled" });
      if (done?.completion_reward_state !== "settled") throw new Error("Status ganjaran belum disahkan.");
      return {
        success: true, completed: true, reward: { status: "awarded", xp, coins },
        celebration: { receipt: ledger.id, xpBefore: total_xp-xp, xpAfter: total_xp, coinsBefore: wallet.balance-coins, coinsAfter: wallet.balance, ...(firstMission ? { badge: FIRST_MISSION_BADGE.id } : {}) },
      };
    } catch {
      // A timeout may follow a successful write. Don't credit again without reconciling.
      await db.LessonProgress.update(progress.id, { completion_reward_state: "needs_review" }).catch(() => {});
      return { success: true, completed: true, reward: { status: "pending_review", xp: 0, coins: 0 } };
    }
  });
}

/** Only callable after the route has verified all five published bonus answers. */
export async function finishValidatedSubtopicBonus({db,studentId,lessonId,title,requireAtomicClaim=false}) {
  return withSubtopicPupilLock(studentId, async () => {
    const rows = await db.LessonProgress.filter({student_id:studentId,lesson_id:lessonId});
    const completed = rows.find(row=>row.completion_status==="completed");
    if (!completed) return {status:"core_required",coins:0,xp:0};
    if (completed.bonus_reward_state === "settled") return {status:"already_claimed",coins:0,xp:0};
    if (completed.bonus_reward_state) return {status:"pending_review",coins:0,xp:0};
    const wallets=await db.Wallet.filter({student_id:studentId});
    if (wallets.length>1) throw Error("Rekod dompet tidak tunggal.");
    if (requireAtomicClaim) {
      const claim=await db.LessonProgress.updateMany(
        { id: completed.id, student_id: studentId, lesson_id: lessonId, completion_status: "completed", bonus_reward_state: null },
        { $set: { bonus_reward_state: "processing" } },
      );
      if (claim?.success !== true || claim.updated !== 1) return {status:"pending_review",coins:0,xp:0};
    } else {
      const claim=await db.LessonProgress.update(completed.id,{bonus_reward_state:"processing"});
      if (claim?.bonus_reward_state!=="processing") return {status:"pending_review",coins:0,xp:0};
    }
    const coins=5;
    try {
      const row=wallets[0];
      const coinsBefore=Number(row?.balance||0), balance=coinsBefore+coins;
      const wallet=row
        ? await incrementWallet(db,row,studentId,coins)
        : await db.Wallet.create({student_id:studentId,balance});
      if (!wallet?.id) throw Error("Baki tidak disahkan.");
      const tx=await db.CoinTransaction.create({
        student_id:studentId,type:"earn",amount:coins,reference_id:"subtopic-bonus:"+completed.id,
        reason:"Laluan Rahsia: "+title,
      });
      if (!tx?.id) throw Error("Transaksi tidak disahkan.");
      const paid=await db.LessonProgress.update(completed.id,{bonus_reward_state:"settled"});
      if (paid?.bonus_reward_state!=="settled") throw Error("Status ganjaran tidak disahkan.");
      return {status:"awarded",coins,xp:0,celebration:{receipt:tx.id,coinsBefore:wallet.balance-coins,coinsAfter:wallet.balance}};
    } catch {
      await db.LessonProgress.update(completed.id,{bonus_reward_state:"needs_review"}).catch(()=>{});
      return {status:"pending_review",coins:0,xp:0};
    }
  });
}
