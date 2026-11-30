import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import {
  requireRole,
  isAdminUser,
  isParentOfStudent,
  verifySecret,
} from '../../shared/authGuard.ts';

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const resHeaders: Record<string, string> = {
    "content-type": "application/json",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };
  if (origin) {
    resHeaders["Access-Control-Allow-Origin"] = origin;
    resHeaders["Vary"] = "Origin";
  }

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: resHeaders });
  }

  try {
    const base44 = createClientFromRequest(req);
    const { user: authUser, errorResponse } = await requireRole(base44, ["admin", "parent"]);
    if (errorResponse) return errorResponse;

    const db = base44.asServiceRole || base44;
    const body = await req.json().catch(() => ({}));

    const query = String(body.query || "").trim();
    const testPin = String(body.test_pin || "").trim();

    const logs: string[] = [];
    logs.push(`Mula ujian diagnostik untuk: '${query}'`);

    if (!query) {
      return Response.json(
        { success: false, error: "Input carian (query) diperlukan." },
        { status: 400, headers: resHeaders }
      );
    }

    const cleanQuery = query.toLowerCase();

    // 1. Fetch student candidates
    const [students, childAccounts] = await Promise.all([
      db.entities.User.filter({ app_role: "student" }).catch(() => []),
      db.entities.User.filter({ is_child_account: true }).catch(() => []),
    ]);

    const userMap = new Map<string, any>();
    [...(students || []), ...(childAccounts || [])].forEach((u: any) => {
      if (u?.id && !u.is_admin && u.role !== "admin") userMap.set(u.id, u);
    });
    const allCandidates = Array.from(userMap.values());

    const matched = allCandidates.find((u: any) => {
      const uUsername = String(u.username || "").toLowerCase();
      const uStudentId = String(u.student_id || "").toLowerCase();
      const uNickname = String(u.nickname || "").toLowerCase();
      return uUsername === cleanQuery || uStudentId === cleanQuery || uNickname === cleanQuery;
    });

    if (!matched) {
      logs.push("Akaun tidak ditemui.");
      return Response.json(
        { success: false, found: false, logs, error: `Akaun '${query}' tidak wujud dalam sistem.` },
        { status: 404, headers: resHeaders }
      );
    }

    // 2. Enforce strict ownership: parents may ONLY inspect their own linked children
    if (!isAdminUser(authUser)) {
      const ownsChild = await isParentOfStudent(db, authUser, matched.id);
      if (!ownsChild) {
        return Response.json(
          { success: false, error: "Akses dinafikan. Anda hanya boleh menyemak akaun anak anda sendiri." },
          { status: 403, headers: resHeaders }
        );
      }
    }

    logs.push(`Rekod ditemui: ${matched.nickname || matched.username} (ID: ${matched.student_id || matched.id})`);

    // 3. Test PIN Verification (without ever returning plaintext PIN)
    let pinVerification = null;
    if (testPin) {
      const pinCheck = await verifySecret(testPin, matched.pin_hash, matched.child_login_pin, "pin");
      const pwdCheck = pinCheck.valid
        ? { valid: false }
        : await verifySecret(testPin, matched.password_hash, null, "password");
      const isMatch = pinCheck.valid || pwdCheck.valid;

      pinVerification = {
        is_valid: isMatch,
        has_pin_hash: Boolean(matched.pin_hash),
      };

      logs.push(`Keputusan ujian PIN: ${isMatch ? "SAH" : "SALAH"}`);
    }

    return Response.json(
      {
        success: true,
        found: true,
        user: {
          id: matched.id,
          username: matched.username,
          nickname: matched.nickname,
          student_id: matched.student_id,
          app_role: matched.app_role || "student",
          account_locked: Boolean(matched.account_locked),
        },
        pin_verification: pinVerification,
        logs,
      },
      { status: 200, headers: resHeaders }
    );
  } catch (error: any) {
    return Response.json(
      { success: false, error: error.message || "Ralat sistem." },
      { status: 500, headers: resHeaders }
    );
  }
});
