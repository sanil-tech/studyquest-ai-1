import { createClientFromRequest } from "npm:@base44/sdk@0.8.65";
import { extractChildToken, verifyChildSessionToken } from "../../shared/authGuard.ts";
import { decideFamilyReward, newFamilyRequest, familyNotice, FamilyError } from "../../shared/familyRewards.mjs";

function reject(status: number, message: string): never { throw new FamilyError(status, message); }
function goodId(id: unknown): id is string { return typeof id === "string" && /^[a-zA-Z0-9_-]{1,80}$/.test(id); }
async function active(db: any, parent: string, student: string) {
  const rows = await db.ParentChildRelationship.filter({ parent_id: parent, child_id: student, status: "active" }, "-created_date", 1);
  if (!rows.length) return false;
  const profile = await db.User.get(student).catch(() => null);
  return profile?.linked_parent_id === parent && profile.is_active !== false;
}
function isRateLimitError(e: any) {
  const status = e?.status ?? e?.response?.status;
  const msg = String(e?.message || e || "");
  return status === 429 || /rate limit/i.test(msg);
}
async function rowById(entity: any, id: string) {
  if (typeof entity?.get === "function") {
    return await entity.get(id).catch(() => null);
  }
  return (await entity.filter({ id }, "-created_date", 1))[0] ?? null;
}

export default async function(req: Request): Promise<Response> {
  try {
    const client = createClientFromRequest(req);
    const db = client.asServiceRole.entities;
    const body = await req.json().catch(() => ({}));
    const me = await client.auth.me().catch(() => null);
    const studentMode = body.viewer === "student" || body.action === "request";
    const student = body.student_id;
    let target = me?.id;
    let studentProfile: any = null;
    if (studentMode) {
      if (!goodId(student)) reject(400, "Profil murid diperlukan.");
      const child = await db.User.get(student).catch(() => null);
      const direct = me?.id === student && String(child?.app_role || me?.app_role).toLowerCase() === "student";
      const token = extractChildToken(req, body);
      const secret = Deno.env.get("CHILD_SESSION_SECRET") || Deno.env.get("BASE44_WEBHOOK_SECRET");
      const signed = secret && secret.length >= 8 && token ? await verifyChildSessionToken(token) : null;
      if (!child || child.is_active === false || (!direct && (signed?.sub !== student || signed?.role !== "student"))) {
        reject(401, "Sesi murid tidak sah. Masuk semula menggunakan PIN Murid.");
      }
      if (me?.id && me.id !== student && !await active(db, me.id, student)) reject(403, "Profil ini tidak dipautkan kepada penjaga.");
      studentProfile = child;
      target = student;
    } else if (!target) reject(401, "Sila log masuk sebagai ibu bapa.");

    if (body.action === "request") {
      if (!goodId(body.reward_id) || !goodId(body.submission)) reject(400, "Butiran ganjaran tidak lengkap.");
      const reward = await rowById(db.Reward, body.reward_id);
      if (!reward || reward.student_id !== target || !await active(db, reward.parent_id, target)) reject(404, "Ganjaran tidak ditemui.");
      const row = await newFamilyRequest(db, { student: target, parent: reward.parent_id, reward, submission: body.submission });
      return Response.json({ success: true, request: row });
    }
    if (["approve","reject"].includes(body.action) && !studentMode) {
      if (!goodId(body.request_id)) reject(400, "Permintaan ganjaran tidak sah.");
      const row = await rowById(db.RewardRequest, body.request_id);
      if (!row || row.family_parent_id !== target || !goodId(row.student_id) || !await active(db, target, row.student_id)) reject(404, "Permintaan tidak ditemui.");
      return Response.json(await decideFamilyReward(db, row, target, body.action, String(body.note ?? "").trim().slice(0,500)));
    }
    if (!["list","inbox","read"].includes(body.action) || (body.action === "list" && studentMode)) reject(400, "Tindakan tidak sah.");
    const rels = await db.ParentChildRelationship.filter(studentMode
      ? { child_id: target, status: "active" } : { parent_id: target, status: "active" }, "-created_date", 100);
    const ids = [...new Set(rels.map((r: any) => studentMode ? r.parent_id : r.child_id).filter(goodId))];

    const validIds = new Set<string>();
    const childNames = new Map<string, string>();
    if (studentMode) {
      for (const parentId of ids) {
        if (studentProfile?.linked_parent_id === parentId && studentProfile.is_active !== false) {
          validIds.add(parentId);
        }
      }
    } else if (ids.length > 0) {
      const profiles = await Promise.all(ids.map((id: string) => db.User.get(id).catch(() => null)));
      ids.forEach((id: string, index: number) => {
        const profile = profiles[index];
        if (profile?.linked_parent_id === target && profile.is_active !== false) {
          validIds.add(id);
          childNames.set(id, profile.nickname || profile.full_name || "Anak anda");
        }
      });
    }

    let rows: any[] = [];
    if (validIds.size > 0) {
      const baseQuery = studentMode ? { student_id: target } : { family_parent_id: target };
      // Load pending/unread separately at parent/student scope (O(1) entity_list calls regardless of child count).
      const [recent, pending, unread, legacy] = await Promise.all([
        db.RewardRequest.filter(baseQuery, "-created_date", 100),
        studentMode ? [] : db.RewardRequest.filter({ ...baseQuery, status: "pending" }, "-created_date", 100),
        body.action === "list" ? [] : db.RewardRequest.filter(studentMode
          ? { ...baseQuery, family_child_read: false, status: { $in: ["approved","rejected"] } }
          : { ...baseQuery, family_parent_read: false }, "-created_date", 100),
        body.action === "list" && !studentMode
          ? db.RewardRequest.filter({ student_id: { $in: [...validIds] }, family_parent_id: null }, "-created_date", 50)
          : [],
      ]);

      const belongsToValidLink = (r: any) => studentMode
        ? validIds.has(r?.family_parent_id)
        : validIds.has(r?.student_id);

      const legacyRewardIds = [...new Set(legacy.map((r: any) => r?.reward_id).filter(goodId))];
      const legacyRewards = legacyRewardIds.length > 0
        ? new Map((await Promise.all(legacyRewardIds.map(async (rid: string) => [rid, await rowById(db.Reward, rid)] as const))))
        : new Map<string, any>();
      const oldRows = legacy
        .map((row: any) => {
          if (!goodId(row?.reward_id) || !validIds.has(row?.student_id)) return null;
          const reward = legacyRewards.get(row.reward_id);
          return reward?.parent_id === target && reward?.student_id === row.student_id
            ? { ...row, legacy_readonly: true }
            : null;
        })
        .filter(Boolean);

      const merged = new Map<string, any>();
      for (const r of [...recent, ...pending, ...unread]) {
        if (!r?.id || !belongsToValidLink(r)) continue;
        merged.set(r.id, { ...r, _student_name: studentMode ? "Anak anda" : (childNames.get(r.student_id) || "Anak anda") });
      }
      for (const r of oldRows) {
        if (!r?.id || merged.has(r.id)) continue;
        merged.set(r.id, { ...r, _student_name: childNames.get(r.student_id) || "Anak anda" });
      }
      rows = [...merged.values()].sort((a, b) => String(b.created_date).localeCompare(String(a.created_date)));
    }
    if (body.action === "list") return Response.json({ success: true, requests: rows });

    const standard = await db.Notification.filter({ user_id: target }, "-created_date", 50);
    const notices = rows.map(row => familyNotice(row, !studentMode)).filter(Boolean);
    const notifications = [...notices, ...standard].sort((a,b) => String(b.created_date).localeCompare(String(a.created_date)));
    if (body.action === "read") {
      const wanted = new Set((Array.isArray(body.ids) ? body.ids : []).slice(0,50));
      await Promise.all(notices.filter(n => !n.read && wanted.has(n.id)).map(n =>
        db.RewardRequest.update(n.reference_id, studentMode ? { family_child_read: true } : { family_parent_read: true })));
      await Promise.all(standard.filter(n => !n.read && wanted.has(n.id)).map(n => db.Notification.update(n.id, { read: true })));
    }
    return Response.json({ success: true, notifications: notifications.slice(0,50), unread: notifications.filter(n => !n.read).length });
  } catch (e) {
    if (e instanceof FamilyError) return Response.json({ success: false, error: e.message }, { status: e.status });
    if (isRateLimitError(e)) {
      return Response.json({ success: false, code: "RATE_LIMIT_EXCEEDED", error: "Sistem sibuk sebentar. Sila cuba lagi dalam beberapa saat." }, { status: 429 });
    }
    console.error("Family portal request failed", e?.name || "unknown");
    return Response.json({ success: false, error: "Status belum dapat disahkan. Muat semula sebelum mencuba lagi." }, { status: 500 });
  }
}
