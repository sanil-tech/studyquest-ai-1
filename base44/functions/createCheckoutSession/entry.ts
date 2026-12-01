import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import Stripe from 'npm:stripe@17.0.0';
import { secrets } from 'base44:runtime';

const PRICE_ID = 'price_1TxowgCmmDVIXqexiwczCiDl';

export default async function(req) {
  try {
    const base44 = createClientFromRequest(req);
    const db = base44.asServiceRole;

    const authUser = await base44.auth.me().catch(() => null);
    if (!authUser || !authUser.id || !authUser.email) {
      return Response.json(
        { error: 'Sila log masuk terlebih dahulu untuk melanggan Premium.' },
        { status: 401 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const reqOrigin = req.headers.get('origin') || '';
    const candidateOrigin = typeof body.origin === 'string' && body.origin.trim() ? body.origin.trim() : reqOrigin;

    let safeOrigin = '';
    try {
      const parsed = new URL(candidateOrigin);
      if (parsed.protocol === 'https:' || parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1') {
        safeOrigin = parsed.origin;
      }
    } catch {
      safeOrigin = '';
    }

    if (!safeOrigin) {
      return Response.json({ error: 'URL asal tidak sah.' }, { status: 400 });
    }

    const user = (await db.entities.User.get(authUser.id).catch(() => null)) || authUser;
    const role = String(user.app_role || user.role || '').toLowerCase();

    if (user.is_child_account === true || body.child_mode_active === true || (role !== 'parent' && role !== 'admin' && user.is_admin !== true)) {
      return Response.json(
        { error: 'Hanya akaun Ibu Bapa yang sah dibenarkan membuat pembelian langganan.' },
        { status: 403 }
      );
    }

    if (user.subscription_tier === 'premium') {
      return Response.json({ error: 'Anda sudah melanggan pelan Premium.' }, { status: 400 });
    }

    const stripe = new Stripe(secrets.get('STRIPE_SECRET_KEY'));

    const session = await stripe.checkout.sessions.create({
      mode: 'subscription',
      line_items: [{ price: PRICE_ID, quantity: 1 }],
      success_url: `${safeOrigin}/premium?status=success`,
      cancel_url: `${safeOrigin}/premium?status=cancelled`,
      metadata: {
        base44_app_id: Deno.env.get('BASE44_APP_ID'),
        user_id: user.id,
        user_email: user.email,
      },
      customer_email: user.email,
      subscription_data: {
        metadata: {
          base44_app_id: Deno.env.get('BASE44_APP_ID'),
          user_id: user.id,
        },
      },
    });

    return Response.json({ url: session.url });
  } catch (error) {
    console.error('createCheckoutSession error:', error);
    return Response.json({ error: error.message || 'Gagal mencipta sesi pembayaran.' }, { status: 500 });
  }
}