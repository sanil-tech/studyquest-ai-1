// base44/functions/engineAdminPreviewCheck/entry.ts
// Server-authoritative QA/staging admin preview check endpoint for Learning Engine v1.
// Requires authenticated platform admin session on the server; strictly read-only (zero DB mutations).
import { createClientFromRequest } from "npm:@base44/sdk@0.8.65";
import { handleEngineAdminPreviewCheck } from "./engineAdminPreviewCheck.js";
import { ikatanNomborKp2027Grader } from "./ikatanNomborKp2027Grader.js";

const REGISTERED_PREVIEW_GRADERS = [ikatanNomborKp2027Grader];

const reply = (body: unknown, status: number) =>
  Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-StudyQuest-Revision": "ikatan-preview-s329a",
    },
  });

export default async function (req: Request): Promise<Response> {
  if (req.method !== "POST") return reply({ success: false, error: "Kaedah tidak dibenarkan." }, 405);
  try {
    const raw = await req.text();
    if (raw.length > 2048) return reply({ success: false, error: "Muatan terlalu besar." }, 413);
    let input: unknown;
    try {
      input = JSON.parse(raw);
    } catch {
      return reply({ success: false, error: "JSON tidak sah." }, 400);
    }

    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch(() => null);

    // Strictly read-only: zero database client access or record mutations.
    const result = handleEngineAdminPreviewCheck({
      user,
      input,
      graders: REGISTERED_PREVIEW_GRADERS,
    });
    return reply(result.body, result.status);
  } catch {
    return reply({ success: false, error: "Semakan pratonton pelayan belum tersedia." }, 503);
  }
}
