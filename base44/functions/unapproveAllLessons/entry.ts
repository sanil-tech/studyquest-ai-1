import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const caller = await base44.auth.me().catch(() => null);
    if (!caller || (caller.role !== 'admin' && caller.app_role !== 'admin')) {
      return Response.json({ success: false, error: 'Admin access required.' }, { status: 403 });
    }

    const db = base44.asServiceRole || base44;
    let count = 0;

    const blocks = await db.entities.LessonBlock.list();
    for (const block of blocks) {
      if (block.review_status === 'approved' || block.status === 'approved') {
        await db.entities.LessonBlock.update(block.id, { review_status: 'draft', status: 'draft' });
        count++;
      }
    }

    const contents = await db.entities.LessonContent.list();
    for (const content of contents) {
      if (content.review_status === 'approved' || content.status === 'approved') {
        await db.entities.LessonContent.update(content.id, { review_status: 'draft', status: 'draft' });
        count++;
      }
    }

    const versions = await db.entities.LessonVersion.list();
    for (const version of versions) {
      if (version.review_status === 'approved' || version.status === 'approved') {
        await db.entities.LessonVersion.update(version.id, { review_status: 'draft', status: 'draft' });
        count++;
      }
    }

    return Response.json({ success: true, updatedCount: count });
  } catch (error: any) {
    console.error('unapproveAllLessons error:', error);
    return Response.json({ success: false, error: error?.message || 'Internal error' }, { status: 500 });
  }
});
