import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { hashSecretPBKDF2, verifySecret } from '../../shared/authGuard.ts';

Deno.serve(async (req) => {
  const resHeaders = {
    "content-type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type, Authorization",
  };

  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: resHeaders });
  }

  try {
    const base44 = createClientFromRequest(req);
    const db = base44.asServiceRole || base44;

    const authUser = await base44.auth.me().catch(() => null);
    if (!authUser || !authUser.id) {
      return Response.json(
        { success: false, error: "Pengesahan diperlukan. Sila log masuk semula." },
        { status: 401, headers: resHeaders }
      );
    }

    const parent = (await db.entities.User.get(authUser.id).catch(() => null)) || authUser;
    const role = String(parent.app_role || authUser.app_role || parent.role || "").toLowerCase();

    if (role !== "parent" && role !== "admin" && parent.is_admin !== true) {
      return Response.json(
        { success: false, error: "Hanya akaun ibu bapa dibenarkan mengurus PIN Penjaga." },
        { status: 403, headers: resHeaders }
      );
    }

    const body = await req.json().catch(() => ({}));
    const action = String(body.action || "status").trim();

    if (action === "status") {
      return Response.json(
        { success: true, has_pin: Boolean(parent.parent_pin_hash) },
        { status: 200, headers: resHeaders }
      );
    }

    const rawPin = String(body.pin || "").trim();
    if (!/^\d{4}$/.test(rawPin)) {
      return Response.json(
        { success: false, error: "PIN Penjaga mestilah tepat 4 digit nombor." },
        { status: 400, headers: resHeaders }
      );
    }

    if (action === "set_pin") {
      const hashed = await hashSecretPBKDF2(rawPin);
      await db.entities.User.update(parent.id, {
        parent_pin_hash: hashed,
      });

      return Response.json(
        { success: true, has_pin: true, message: "PIN Penjaga berjaya disimpan." },
        { status: 200, headers: resHeaders }
      );
    }

    if (action === "verify_pin") {
      if (!parent.parent_pin_hash) {
        return Response.json(
          { success: true, has_pin: false, valid: false },
          { status: 200, headers: resHeaders }
        );
      }

      const result = await verifySecret(rawPin, parent.parent_pin_hash, null, "pin");
      return Response.json(
        { success: true, has_pin: true, valid: result.valid },
        { status: 200, headers: resHeaders }
      );
    }

    return Response.json(
      { success: false, error: "Tindakan tidak sah." },
      { status: 400, headers: resHeaders }
    );
  } catch (err: any) {
    console.error("manageParentPin error:", err);
    return Response.json(
      { success: false, error: err?.message || "Ralat pelayan semasa memproses PIN Penjaga." },
      { status: 500, headers: resHeaders }
    );
  }
});
