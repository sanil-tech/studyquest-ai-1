import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';
import { extractChildToken, verifyChildSessionToken } from '../../shared/authGuard.ts';
import { persistKenaliSifarQA, QA_LESSON, QA_STUDENT } from '../../shared/kenaliSifarProgressQA.ts';

Deno.serve(async (req) => {
  const respond = (data: Record<string, unknown>, status: number) =>
    Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
  if (req.method !== 'POST') return respond({ success: false }, 405);
  let stage = 'request';
  try {
    const body = await req.json().catch(() => null);
    if (!body || typeof body !== 'object') return respond({ success: false }, 400);
    const token = extractChildToken(req, body);
    if (!token) return respond({ success: false }, 401);
    const session = await verifyChildSessionToken(token);
    if (session?.sub !== QA_STUDENT) return respond({ success: false }, 403);
    if (body.lesson_id !== QA_LESSON) return respond({ success: false }, 404);
    stage = 'client';
    const base44 = createClientFromRequest(req);
    const result = await persistKenaliSifarQA(base44.asServiceRole.entities, session.sub, body, (step) => { stage = step; });
    if (typeof result.status === 'number') return respond({ success: false }, result.status);
    if (typeof result.score !== 'number') return respond({ success: false }, 500);
    return respond({ success: true, score: result.score }, 200);
  } catch (error) {
    const e = error as { status?: number; response?: { status?: number; data?: unknown } };
    const status = e?.status ?? e?.response?.status;
    console.warn('Kenali Sifar QA failed', stage, typeof status === 'number' ? status : 'local');
    return respond({ success: false }, 500);
  }
});
