// base44/shared/authGuard.ts
// Shared cryptographic PIN/password hashing (PBKDF2-SHA256), signed child session tokens (HMAC-SHA256),
// and role/ownership authorization guards for StudyQuest Base44 backend functions.

const PBKDF2_ITERATIONS = 100_000;
const CHILD_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 days

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function hexToBytes(hex: string) {
  const clean = hex.trim();
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function toBase64Url(input: Uint8Array | string): string {
  const str =
    typeof input === "string"
      ? btoa(unescape(encodeURIComponent(input)))
      : btoa(String.fromCharCode(...input));
  return str.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(b64url: string): string {
  const padded = b64url.replace(/-/g, "+").replace(/_/g, "/") + "=".repeat((4 - (b64url.length % 4)) % 4);
  return decodeURIComponent(escape(atob(padded)));
}

function getSessionSecret(): string {
  try {
    const envSecret =
      Deno.env.get("CHILD_SESSION_SECRET") ||
      Deno.env.get("BASE44_WEBHOOK_SECRET") ||
      Deno.env.get("BASE44_APP_ID");
    if (envSecret && envSecret.length >= 8) {
      return `sq_hmac_v1_${envSecret}`;
    }
  } catch {
    // Fallback below if Deno.env is restricted
  }
  return "sq_hmac_v1_runtime_fallback_key";
}

/**
 * Cryptographically hashes a PIN or password using PBKDF2-SHA256 with a random 16-byte salt.
 * Output format: pbkdf2_sha256$<iterations>$<saltHex>$<hashHex>
 */
export async function hashSecretPBKDF2(secret: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const derivedBits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      salt,
      iterations: PBKDF2_ITERATIONS,
      hash: "SHA-256",
    },
    keyMaterial,
    256
  );
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(new Uint8Array(derivedBits))}`;
}

/**
 * Verifies a plaintext PIN/password against a PBKDF2-SHA256 hash or legacy Base64 hash.
 * Returns { valid, needsUpgrade } so callers can transparently migrate legacy accounts.
 */
export async function verifySecret(
  input: string,
  storedHash?: string | null,
  legacyPlaintext?: string | null,
  kind: "pin" | "password" = "pin"
): Promise<{ valid: boolean; needsUpgrade: boolean }> {
  const cleanInput = String(input || "").trim();
  if (!cleanInput) return { valid: false, needsUpgrade: false };

  // 1. Modern PBKDF2-SHA256 verification
  if (storedHash && storedHash.startsWith("pbkdf2_sha256$")) {
    const parts = storedHash.split("$");
    if (parts.length === 4) {
      const iterations = parseInt(parts[1], 10);
      const salt = hexToBytes(parts[2]);
      const expectedHex = parts[3];
      if (!Number.isNaN(iterations) && iterations >= 10_000 && salt.length >= 8) {
        const keyMaterial = await crypto.subtle.importKey(
          "raw",
          new TextEncoder().encode(cleanInput),
          "PBKDF2",
          false,
          ["deriveBits"]
        );
        const derivedBits = await crypto.subtle.deriveBits(
          {
            name: "PBKDF2",
            salt,
            iterations,
            hash: "SHA-256",
          },
          keyMaterial,
          256
        );
        const actualHex = bytesToHex(new Uint8Array(derivedBits));
        if (timingSafeEqual(actualHex, expectedHex)) {
          return { valid: true, needsUpgrade: Boolean(legacyPlaintext) };
        }
      }
    }
    return { valid: false, needsUpgrade: false };
  }

  // 2. Legacy migration support (Base64 salted or legacy plaintext) — flagged for immediate upgrade
  const legacyB64 =
    kind === "pin"
      ? btoa(unescape(encodeURIComponent(`SQ_PIN_SALT_${cleanInput}_2026`)))
      : btoa(unescape(encodeURIComponent(`SQ_PWD_SALT_${cleanInput}_2026`)));

  if (storedHash && timingSafeEqual(storedHash, legacyB64)) {
    return { valid: true, needsUpgrade: true };
  }
  if (legacyPlaintext && timingSafeEqual(String(legacyPlaintext).trim(), cleanInput)) {
    return { valid: true, needsUpgrade: true };
  }

  return { valid: false, needsUpgrade: false };
}

/**
 * Signs an HMAC-SHA256 session token for PIN-authenticated child accounts.
 */
export async function signChildSessionToken(studentId: string, guardianId?: string): Promise<string> {
  const now=Date.now();
  const payload = {
    sub: studentId,
    role: "student",
    iat: now,
    exp: now + (guardianId ? 8 * 60 * 60 * 1000 : CHILD_TOKEN_TTL_MS),
    ...(guardianId ? { guardian_sub: guardianId } : {}),
  };
  const payloadEncoded = toBase64Url(JSON.stringify(payload));
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(getSessionSecret()),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sigBuf = await crypto.subtle.sign(
    "HMAC",
    key,
    new TextEncoder().encode(payloadEncoded)
  );
  const sigEncoded = toBase64Url(new Uint8Array(sigBuf));
  return `${payloadEncoded}.${sigEncoded}`;
}

/**
 * Verifies an HMAC-SHA256 child session token and returns its payload if valid and unexpired.
 */
export async function verifyChildSessionToken(
  token?: string | null
): Promise<{ sub: string; role: string; exp: number } | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;

  try {
    const [payloadEncoded, sigEncoded] = parts;
    const key = await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(getSessionSecret()),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"]
    );
    const expectedBuf = await crypto.subtle.sign(
      "HMAC",
      key,
      new TextEncoder().encode(payloadEncoded)
    );
    const expectedSig = toBase64Url(new Uint8Array(expectedBuf));
    if (!timingSafeEqual(sigEncoded, expectedSig)) return null;

    const parsed = JSON.parse(fromBase64Url(payloadEncoded));
    if (!parsed?.sub || typeof parsed.exp !== "number" || Date.now() > parsed.exp) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function extractChildToken(req: Request, body?: any): string | null {
  const headerToken = req.headers.get("x-child-session") || req.headers.get("X-Child-Session");
  if (headerToken) return headerToken.trim();
  if (body?.child_session_token && typeof body.child_session_token === "string") {
    return body.child_session_token.trim();
  }
  return null;
}

export function isAdminOrTeacher(user: any): boolean {
  if (!user) return false;
  const role = String(user.app_role || user.role || "").toLowerCase();
  return role === "admin" || role === "teacher" || user.is_admin === true;
}

export function isAdminUser(user: any): boolean {
  if (!user) return false;
  const role = String(user.app_role || user.role || "").toLowerCase();
  return role === "admin" || user.is_admin === true;
}

/**
 * Verifies that the request comes from an authenticated Base44 user matching one of allowedRoles.
 */
export async function requireRole(
  base44: any,
  allowedRoles: string[]
): Promise<{ user: any; errorResponse: Response | null }> {
  const user = await base44.auth.me().catch(() => null);
  if (!user || !user.id) {
    return {
      user: null,
      errorResponse: Response.json(
        { success: false, error: "Pengesahan diperlukan. Sila log masuk terlebih dahulu." },
        { status: 401 }
      ),
    };
  }

  const normalizedAllowed = allowedRoles.map((r) => r.toLowerCase());
  const role = String(user.app_role || user.role || "").toLowerCase();
  const allowed =
    normalizedAllowed.includes(role) ||
    (normalizedAllowed.includes("admin") && (user.is_admin === true || user.role === "admin"));

  if (!allowed) {
    return {
      user: null,
      errorResponse: Response.json(
        { success: false, error: "Akses dinafikan. Anda tidak mempunyai kebenaran untuk tindakan ini." },
        { status: 403 }
      ),
    };
  }

  return { user, errorResponse: null };
}

/**
 * Verifies whether a parent user owns/is linked to a target child student.
 */
export async function isParentOfStudent(
  db: any,
  parentUser: any,
  targetStudentId: string
): Promise<boolean> {
  if (!parentUser?.id || !targetStudentId) return false;

  const parentRecord = await db.entities.User.get(parentUser.id).catch(() => parentUser);
  const linkedArr = Array.isArray(parentRecord?.linked_student_ids)
    ? parentRecord.linked_student_ids
    : Array.isArray(parentUser?.linked_student_ids)
      ? parentUser.linked_student_ids
      : [];

  if (linkedArr.includes(targetStudentId)) return true;

  const targetChild = await db.entities.User.get(targetStudentId).catch(() => null);
  if (targetChild?.linked_parent_id === parentUser.id) return true;

  const rels = await db.entities.ParentChildRelationship.filter({
    parent_id: parentUser.id,
    child_id: targetStudentId,
  }).catch(() => []);

  return Array.isArray(rels) && rels.some((r: any) => r.status !== "removed" && r.status !== "rejected");
}

/**
 * Authorizes access to a specific student's data via either:
 * 1) Authenticated Base44 user (the student themselves, linked parent, teacher, or admin), OR
 * 2) Valid HMAC-SHA256 child_session_token matching targetStudentId.
 */
export async function verifyStudentAccess(
  req: Request,
  base44: any,
  db: any,
  targetStudentId: string,
  body?: any
): Promise<{ authorized: boolean; actor: any; errorResponse: Response | null }> {
  const authUser = await base44.auth.me().catch(() => null);

  if (authUser && authUser.id) {
    if (authUser.id === targetStudentId || isAdminOrTeacher(authUser)) {
      return { authorized: true, actor: authUser, errorResponse: null };
    }
    const parentRole = String(authUser.app_role || authUser.role || "").toLowerCase();
    if (parentRole === "parent") {
      const linked = await isParentOfStudent(db, authUser, targetStudentId);
      if (linked) {
        return { authorized: true, actor: authUser, errorResponse: null };
      }
    }
    return {
      authorized: false,
      actor: null,
      errorResponse: Response.json(
        { success: false, error: "Akses dinafikan kepada data pelajar ini." },
        { status: 403 }
      ),
    };
  }

  // Fallback for PIN-authenticated child accounts using signed token
  const childToken = extractChildToken(req, body);
  const verifiedChild = await verifyChildSessionToken(childToken);
  if (verifiedChild && verifiedChild.sub === targetStudentId) {
    return {
      authorized: true,
      actor: { id: verifiedChild.sub, app_role: "student", via_child_token: true },
      errorResponse: null,
    };
  }

  return {
    authorized: false,
    actor: null,
    errorResponse: Response.json(
      { success: false, error: "Sesi tidak sah atau tamat tempoh. Sila log masuk semula." },
      { status: 401 }
    ),
  };
}
