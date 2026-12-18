import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import {
  hashSecretPBKDF2,
  verifySecret,
  signChildSessionToken,
} from '../../shared/authGuard.ts';

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") || "";
  const resHeaders: Record<string, string> = {
    "content-type": "application/json",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Child-Session",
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
    const body = await req.json().catch(() => ({}));

    const rawInput = String(body.username || body.student_id || "").trim();
    const cleanInput = rawInput.toLowerCase();
    const pinInput = String(body.pin || body.password || "").trim();
    const portalMode = Object.hasOwn(body, "portal_child_id");
    const reply = (status: number, code: string, error: string) =>
      Response.json({ success: false, code, error }, { status, headers: resHeaders });
    const db = base44.asServiceRole || base44;
    let matchedUser: any = null;
    let portalGuardianId: string | undefined;

    if (portalMode) {
      const childId = typeof body.portal_child_id === "string" ? body.portal_child_id.trim() : "";
      const actor = await base44.auth.me().catch(() => null);
      if (!actor?.id) return reply(401, "PARENT_SESSION_REQUIRED", "Sesi ibu bapa tamat. Sila log masuk semula.");
      const guardian = await db.entities.User.get(actor.id).catch(() => null);
      if (!guardian || String(guardian.app_role || actor.app_role || "").toLowerCase() !== "parent" ||
          guardian.is_child_account === true || !/^[a-zA-Z0-9_-]{1,100}$/.test(childId)) {
        return reply(403, "PARENT_CHILD_UNAVAILABLE", "Profil ini tidak tersedia dalam akaun ibu bapa ini.");
      }
      const [relations, child] = await Promise.all([
        db.entities.ParentChildRelationship.filter({ parent_id: guardian.id, child_id: childId, status: "active" }),
        db.entities.User.get(childId)
      ]);
      if (!relations?.some((r: any) => r.parent_id === guardian.id && r.child_id === childId && r.status === "active") ||
          child?.id !== childId || child.app_role !== "student" || child.is_admin === true || child.role === "admin" ||
          ["inactive", "suspended", "disabled"].includes(String(child.status || "").toLowerCase())) {
        return reply(403, "PARENT_CHILD_UNAVAILABLE", "Profil ini tidak tersedia dalam akaun ibu bapa ini.");
      }
      if (!/^\d{4,6}$/.test(pinInput)) return reply(400, "CHILD_PIN_REQUIRED", "Masukkan PIN Murid 4 hingga 6 digit.");
      matchedUser = child;
      portalGuardianId = guardian.id;
    } else {
      if (!cleanInput) return reply(400, "STUDENT_ID_REQUIRED", "Sila masukkan Username atau ID Murid.");
      if (pinInput.length < 4) return reply(400, "CHILD_PIN_REQUIRED", "Sila masukkan PIN yang sah.");

      const [students, childAccounts] = await Promise.all([
        db.entities.User.filter({ app_role: "student" }).catch(() => []),
        db.entities.User.filter({ is_child_account: true }).catch(() => []),
      ]);
      const candidateMap = new Map<string, any>();
      [...(students || []), ...(childAccounts || [])].forEach((u: any) => {
        if (u?.id && !u.is_admin && u.role !== "admin" && u.app_role !== "admin" && u.app_role !== "parent") {
          candidateMap.set(u.id, u);
        }
      });
      const studentCandidates = Array.from(candidateMap.values());
      matchedUser = studentCandidates.find((u: any) => {
        const uUsername = String(u.username || "").trim().toLowerCase();
        const uStudentId = String(u.student_id || "").trim().toLowerCase();
        return uUsername === cleanInput || uStudentId === cleanInput;
      });
      if (!matchedUser) {
        const nicknameMatches = studentCandidates.filter(
          (u: any) => String(u.nickname || "").trim().toLowerCase() === cleanInput
        );
        if (nicknameMatches.length === 1) matchedUser = nicknameMatches[0];
      }
      if (!matchedUser) return reply(401, "STUDENT_CREDENTIAL_INVALID", "Username/ID Murid atau PIN tidak sah.");
    }

    const user = matchedUser;

    // 3. Check lockout & PIN login status BEFORE verifying credentials
    if (user.account_locked) {
      return reply(403, "CHILD_ACCOUNT_LOCKED", "Akaun murid dikunci. Buka kunci melalui Urus PIN Murid.");
    }

    if (user.pin_enabled === false && (portalMode || !user.password_hash)) {
      return reply(403, "CHILD_PIN_DISABLED", "Log masuk PIN murid dinyahdayakan. Semak tetapan dalam Urus PIN Murid.");
    }

    // 4. Cryptographically verify PIN or Password (NEVER mutate user record before verification!)
    if (portalMode && !user.pin_hash && !user.child_login_pin) {
      return reply(409, "CHILD_PIN_NOT_SET", "PIN Murid belum ditetapkan. Tetapkan PIN di Portal Ibu Bapa dahulu.");
    }
    const pinCheck = await verifySecret(pinInput, user.pin_hash, user.child_login_pin, "pin");
    const pwdCheck = pinCheck.valid || portalMode
      ? { valid: false, needsUpgrade: false }
      : await verifySecret(pinInput, user.password_hash, null, "password");

    if (!pinCheck.valid && !pwdCheck.valid) {
      const newFailedAttempts = (Number(user.failed_login_attempts) || 0) + 1;
      const shouldLock = newFailedAttempts >= 5;

      await db.entities.User.update(user.id, {
        failed_login_attempts: newFailedAttempts,
        account_locked: shouldLock,
      }).catch(() => null);

      return Response.json(
        {
          success: false,
          code: shouldLock ? "CHILD_ACCOUNT_LOCKED" : portalMode ? "CHILD_PIN_INCORRECT" : "STUDENT_CREDENTIAL_INVALID",
          error: shouldLock
            ? "PIN salah. Akaun dikunci kerana terlalu banyak percubaan."
            : "Username/ID Murid atau PIN tidak sah.",
        },
        { status: 401, headers: resHeaders }
      );
    }

    // 5. Reset lockout counters & transparently upgrade legacy PIN hashes to PBKDF2-SHA256
    const updateFields: Record<string, any> = {
      failed_login_attempts: 0,
      account_locked: false,
      last_login_at: new Date().toISOString(),
    };

    if (pinCheck.valid && pinCheck.needsUpgrade) {
      updateFields.pin_hash = await hashSecretPBKDF2(pinInput);
      updateFields.child_login_pin = null; // Remove plaintext PIN storage
    } else if (pwdCheck.valid && pwdCheck.needsUpgrade) {
      updateFields.password_hash = await hashSecretPBKDF2(pinInput);
    }

    await db.entities.User.update(user.id, updateFields).catch(() => null);

    // 6. Issue HMAC-SHA256 signed child session token
    const sessionToken = await signChildSessionToken(user.id, portalGuardianId);

    return Response.json(
      {
        success: true,
        ...(portalMode ? { authenticated_via: "parent_child_pin" } : {}),
        session_token: sessionToken,
        user: {
          id: user.id,
          username: user.username || cleanInput,
          student_id: user.student_id,
          nickname: user.nickname || user.full_name || "Pelajar",
          full_name: user.full_name,
          profile_completed: user.profile_completed !== false,
          app_role: "student",
          selected_avatar: user.selected_avatar,
          avatar_emoji: user.avatar_emoji,
          profile_picture_url: user.profile_picture_url || "",
          selected_creature: user.selected_creature || "mat",
          is_child_account: user.is_child_account === true,
          education_level: user.education_level || user.school_year || "",
        },
      },
      { status: 200, headers: resHeaders }
    );
  } catch (error: any) {
    console.error("ChildLogin Error:", error);
    const errStatus = error?.status ?? error?.response?.status;
    const errMsg = String(error?.message || error || "");
    if (errStatus === 429 || /rate limit/i.test(errMsg)) {
      const retryMatch = errMsg.match(/retry after\s+(\d+)\s*s/i);
      const retryAfter = retryMatch ? Number(retryMatch[1]) : undefined;
      return Response.json(
        {
          success: false,
          code: "CHILD_LOGIN_BUSY",
          ...(retryAfter ? { retry_after: retryAfter } : {}),
          error: retryAfter
            ? `Sistem sedang sibuk sebentar. Tunggu ${retryAfter} saat dan cuba lagi.`
            : "Sistem sedang sibuk sebentar. Tunggu beberapa saat dan cuba lagi.",
        },
        { status: 429, headers: resHeaders }
      );
    }
    return Response.json(
      { success: false, error: "Ralat pelayan semasa log masuk." },
      { status: 500, headers: resHeaders }
    );
  }
});