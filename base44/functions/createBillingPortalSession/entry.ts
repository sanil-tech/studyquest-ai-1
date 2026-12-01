import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import Stripe from 'npm:stripe@17.0.0';
import { secrets } from 'base44:runtime';

function resolveSafeOrigin(req: Request, bodyOrigin?: string): string | null {
  const headerOrigin = req.headers.get('origin');
  const candidate = headerOrigin || bodyOrigin || '';
  if (!candidate) return null;
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    // If Origin header is present, require exact match to prevent open redirects
    if (headerOrigin && bodyOrigin && parsed.origin !== new URL(headerOrigin).origin) {
      return new URL(headerOrigin).origin;
    }
    return parsed.origin;
  } catch {
    return null;
  }
}

export default async function(req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);

    // 1. Strictly require authenticated session — never trust email from request body
    const authUser = await base44.auth.me().catch(() => null);
    if (!authUser || !authUser.id || !authUser.email) {
      return Response.json(
        { error: 'Pengesahan diperlukan untuk mengakses portal bil.' },
        { status: 401 }
      );
    }

    const db = base44.asServiceRole;
    const body = await req.json().catch(() => ({}));
    const safeOrigin = resolveSafeOrigin(req, body.origin);

    if (!safeOrigin) {
      return Response.json({ error: 'Origin tidak sah.' }, { status: 400 });
    }

    const userRecord = await db.entities.User.get(authUser.id).catch(() => null);
    const user = userRecord || authUser;
    const role = String(user.app_role || user.role || '').toLowerCase();

    if (user.is_child_account === true || body.child_mode_active === true || (role !== 'parent' && role !== 'admin' && user.is_admin !== true)) {
      return Response.json(
        { error: 'Hanya akaun Ibu Bapa yang sah dibenarkan mengakses portal bil.' },
        { status: 403 }
      );
    }

    const userEmail = String(user.email || authUser.email).trim().toLowerCase();

    if (user.subscription_tier !== 'premium') {
      return Response.json(
        { error: 'Tiada langganan aktif untuk diuruskan.' },
        { status: 400 }
      );
    }

    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));

    const customers = await stripe.customers.list({ email: userEmail, limit: 1 });
    let customerId = customers.data[0]?.id;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: userEmail,
        metadata: { user_id: user.id, base44_app_id: Deno.env.get('BASE44_APP_ID') },
      });
      customerId = customer.id;
    }

    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${safeOrigin}/parent/billing`,
    });

    return Response.json({ url: session.url });
  } catch (error: any) {
    console.error('createBillingPortalSession error:', error);
    return Response.json(
      { error: error.message || 'Gagal mencipta sesi portal bil.' },
      { status: 500 }
    );
  }
}