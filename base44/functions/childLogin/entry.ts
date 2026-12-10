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

    if (!cleanInput) {
      return Response.json(
        { success: false, error: "Sila masukkan Username atau ID Murid." },
        { status: 400, headers: resHeaders }
      );
    }

    if (!pinInput || pinInput.length < 4) {
      return Response.json(
        { success: false, error: "Sila masukkan PIN 4-digit yang sah." },
        { status: 400, headers: resHeaders }
      );
    }

    const db = base44.asServiceRole || base44;

    // 1. Fetch ONLY student/child accounts — NEVER match parent, teacher, or admin accounts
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

    // 2. Exact matching on username or student_id first (strictly scoped to student records)
    let matchedUser = studentCandidates.find((u: any) => {
      const uUsername = String(u.username || "").trim().toLowerCase();
      const uStudentId = String(u.student_id || "").trim().toLowerCase();
      return uUsername === cleanInput || uStudentId === cleanInput;
    });

    // Fallback: unique exact nickname match among student accounts only
    if (!matchedUser) {
      const nicknameMatches = studentCandidates.filter(
        (u: any) => String(u.nickname || "").trim().toLowerCase() === cleanInput
      );
      if (nicknameMatches.length === 1) {
        matchedUser = nicknameMatches[0];
      }
    }

    if (!matchedUser) {
      return Response.json(
        { success: false, error: "Username/ID Murid atau PIN tidak sah." },
        { status: 401, headers: resHeaders }
      );
    }

    const user = matchedUser;

    // 3. Check lockout & PIN login status BEFORE verifying credentials
    if (user.account_locked) {
      return Response.json(
        { success: false, error: "Akaun ini telah dikunci sementara. Sila minta ibu bapa anda untuk membuka semula kunci." },
        { status: 403, headers: resHeaders }
      );
    }

    if (user.pin_enabled === false && !user.password_hash) {
      return Response.json(
        { success: false, error: "Log masuk PIN dinyahdayakan untuk akaun ini." },
        { status: 403, headers: resHeaders }
      );
    }

    // 4. Cryptographically verify PIN or Password (NEVER mutate user record before verification!)
    const pinCheck = await verifySecret(pinInput, user.pin_hash, user.child_login_pin, "pin");
    const pwdCheck = pinCheck.valid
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
    const sessionToken = await signChildSessionToken(user.id);

    return Response.json(
      {
        success: true,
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
    return Response.json(
      { success: false, error: "Ralat pelayan semasa log masuk." },
      { status: 500, headers: resHeaders }
    );
  }
});