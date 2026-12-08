import { createClientFromRequest } from "npm:@base44/sdk";
import { requireRole } from "../../shared/authGuard.ts";
import { audioBlockPayload, readZeroAudioManifest, validZeroAudioAsset, zeroAudioPlan, zeroVersionScripts } from "../../shared/kenaliSifarAudioPlan.mjs";
const appId = "6a3f271e41dc4ee0d0d5abdf";
const versionId = "6b17c0e55ccd2b7d4f7c1eaa";
const lessonId = "6b0f56ff80badfbfdf2a8fbf";
const targets = ["quiz-4", "quiz-5-feedback", "quiz-5", "quiz-6-feedback", "quiz-6", "quiz-7-feedback", "quiz-7", "quiz-8-feedback", "quiz-8", "quiz-9-feedback", "quiz-9"];
const numbers: Record<string, string> = {"0":"sifar","1":"satu","2":"dua","3":"tiga","4":"empat","5":"lima"};
let busy = false;
Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return Response.json({ reason:"Kaedah tidak disokong." }, { status:405 });
  const base = createClientFromRequest(req);
  const auth = await requireRole(base, ["admin"]);
  if (auth.errorResponse) return auth.errorResponse;
  const payload = await req.json().catch(() => ({}));
  const service = base.asServiceRole;
  const db = service.entities;
  const load = async () => {
    const version = await db.LessonVersion.get(versionId).catch(() => null);
    if (!version || version.lesson_id !== lessonId || version.status !== "draft") throw new Error("Draf Production Versi 6 tidak tersedia.");
    const blocks = await db.LessonBlock.filter({ lesson_version_id:versionId });
    const plan = await zeroAudioPlan(blocks);
    const scripts = zeroVersionScripts(blocks);
    const story = blocks.find((b) => b.block_type === "STORY_HOOK");
    if (!story || !plan || !scripts || blocks.length !== 8 || Object.keys(plan).length !== 47) throw new Error("Struktur atau pelan audio tidak sepadan.");
    const manifest = readZeroAudioManifest(blocks);
    const missing = Object.keys(plan).filter(k => !validZeroAudioAsset(manifest[k], plan[k], appId));
    if (missing.some(k => !targets.includes(k))) throw new Error("Klip di luar 11 slot yang diluluskan perlu disemak.");
    return { plan, scripts, story, missing, saved:Object.keys(plan).length-missing.length };
  };
  try {
    const current = await load();
    if (payload.action === "inspect") return Response.json({ versionId, saved:current.saved, missing:current.missing });
    if (payload.action !== "generate" || typeof payload.clip !== "string" || !targets.includes(payload.clip)) return Response.json({ reason:"Klip tidak diluluskan." }, { status:400 });
    const clip: string = payload.clip;
    if (!current.missing.includes(clip)) return Response.json({ saved:current.saved, missing:current.missing, skipped:true });
    if (busy) return Response.json({ reason:"Penjanaan lain masih berjalan." }, { status:409 });
    busy = true;
    try {
      const plain = current.scripts[clip].replace(/\b[0-5]\b/g, (v) => numbers[v]);
      const input = clip.endsWith("-feedback") ? plain : "Jom, adik! " + plain;
      const { baseURL, token, headers } = service.aiGateway.connection();
      const res = await fetch(baseURL.replace(/\/+$/, "") + "/audio/speech", {
        method:"POST", headers:{ ...headers, Authorization:"Bearer "+token, "Content-Type":"application/json" },
        body:JSON.stringify({ model:"gemini_2_5_flash_tts", voice:"Leda", input, response_format:"wav" }),
        signal:AbortSignal.timeout(28000),
      });
      if (!res.ok) return Response.json({ reason:"Gateway HTTP "+res.status }, { status:503 });
      const bytes = new Uint8Array(await res.arrayBuffer());
      const magic = (offset:number) => String.fromCharCode(...bytes.subarray(offset,offset+4));
      if (bytes.length <= 44 || magic(0)!=="RIFF" || magic(8)!=="WAVE") throw new Error("Fail WAV tidak sah.");
      const fresh = await load();
      if (fresh.plan[clip] !== current.plan[clip] || fresh.story.id !== current.story.id) throw new Error("Skrip berubah semasa penjanaan.");
      if (!fresh.missing.includes(clip)) return Response.json({ saved:fresh.saved, missing:fresh.missing, skipped:true });
      const core = service.integrations.Core;
      const file = new File([bytes], "suku-ceria-"+current.plan[clip]+".wav", { type:"audio/wav" });
      const uploaded = typeof core.UploadPublicFile === "function" ? await core.UploadPublicFile({ file }) : await core.UploadFile({ file });
      const entry = { url:uploaded?.file_url || uploaded?.url, hash:current.plan[clip], voice:"leda", model:"gemini_2_5_flash_tts", delivery:"ceria" };
      if (!validZeroAudioAsset(entry, current.plan[clip], appId)) throw new Error("Pautan audio tidak disahkan.");
      const beforeWrite = await load();
      if (beforeWrite.plan[clip] !== current.plan[clip] || beforeWrite.story.id !== current.story.id) throw new Error("Draf berubah sebelum simpan.");
      if (!beforeWrite.missing.includes(clip)) return Response.json({ saved:beforeWrite.saved, missing:beforeWrite.missing, skipped:true });
      const storyPayload = audioBlockPayload(beforeWrite.story);
      await db.LessonBlock.update(beforeWrite.story.id, { payload:{ ...storyPayload, suku_audio:{ ...(storyPayload.suku_audio ?? {}), [clip]:entry } } });
      const after = await load();
      if (after.missing.includes(clip)) throw new Error("Klip belum disahkan dalam storan.");
      return Response.json({ saved:after.saved, missing:after.missing, clip, credits:res.headers.get("x-base44-credits") });
    } finally { busy = false; }
  } catch (e) {
    const msg = e instanceof Error && /^(Draf|Struktur|Klip|Fail WAV|Skrip|Pautan)/.test(e.message) ? e.message : "Panggilan penjanaan atau simpanan gagal.";
    return Response.json({ reason:msg });
  }
});
