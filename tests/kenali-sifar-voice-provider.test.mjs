
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { stripTypeScriptTypes } from "node:module";
import test from "node:test";

const entryUrl = new URL("../base44/functions/generateSukuPenyuVoice/entry.ts", import.meta.url);
const entry = (await readFile(entryUrl, "utf8")).replace(/^import .*;\r?$/gm, "");
const js = stripTypeScriptTypes(entry);
const load = new Function("Deno", "createClientFromRequest", "fetch", "console", js);

function fixture({ user = { id: "synthetic-admin" }, gatewayStatus = 200, directStatus = 429, failFirstGateway = false } = {}) {
  let handler;
  const calls = [];
  const warnings = [];
  let sunnyCalls = 0;
  const wav = Buffer.alloc(46);
  wav.write("RIFF");
  wav.write("WAVE", 8);
  const runtime = { serve: fn => { handler = fn; }, env: { get: key => key === "GEMINI_APP_KEY" ? "mock-secret" : undefined } };
  const base44 = { auth: { me: async () => user }, asServiceRole: {
    entities: {},
    aiGateway: { connection: () => ({ baseURL: "https://voice.test/", token: "mock-gateway", headers: { "x-mock-preview-state": "preview" } }) },
    integrations: { Core: { GenerateSpeech: async () => { sunnyCalls++; return { url: "https://voice.test/sunny" }; } } },
  } };
  const fakeFetch = async (url, init) => {
    const body = JSON.parse(init.body);
    calls.push({ url, body, headers: init.headers });
    if (url.includes("generativelanguage.googleapis.com")) return new Response(null, { status: directStatus, headers: { "Retry-After": "60" } });
    if (failFirstGateway && body.model === "google/gemini-3.8-flash-tts") throw new Error("mock transport failure");
    if (gatewayStatus !== 200) return new Response(null, { status: gatewayStatus });
    return new Response(wav, { headers: { "Content-Type": "audio/wav" } });
  };
  load(runtime, () => base44, fakeFetch, { info() {}, warn(...args) { warnings.push(args.join(" ")); } });
  const request = (clip, other = {}) => handler(new Request("https://test.invalid/functions/generateSukuPenyuVoice", {
    method: "POST", body: JSON.stringify({ clip, ...other }),
  }));
  return { request, calls, warnings, sunnyCalls: () => sunnyCalls };
}

test("worked guide stays on Leda when direct Gemini hits its request limit", async () => {
  const f = fixture();
  const first = await f.request("worked-guli-1", { text: "do not use caller text" });
  const payload = await first.json();
  assert.equal(first.status, 200);
  assert.equal(payload.voiceVariant, "leda");
  assert.equal(Buffer.from(payload.audioBase64, "base64").toString("ascii", 0, 4), "RIFF");
  assert.equal(f.calls[1].body.voice, "Leda");
  assert.equal(f.calls[1].body.input, "Lihat bekas Adam.");
  assert.equal((await f.request("worked-guli-2")).status, 200);
  assert.equal(f.calls.filter(x => x.url.includes("generativelanguage")).length, 1);
  assert.equal((await f.request("worked-guli-2")).status, 200);
  assert.equal(f.calls.length, 3, "subsequent request uses cached bytes");
  assert.equal(f.sunnyCalls(), 0);
});

test("strict guide does not switch to Sunny if both Leda routes are limited", async () => {
  const f = fixture({ gatewayStatus: 429 });
  assert.equal((await f.request("worked-guli-3")).status, 503);
  assert.equal((await f.request("worked-pencil-1")).status, 503);
  assert.equal(f.calls.length, 2, "both limited routes respect cooldown");
  assert.equal(f.sunnyCalls(), 0);
});

test("unauthenticated callers cannot use either voice provider", async () => {
  const f = fixture({ user: null });
  assert.equal((await f.request("worked-guli-1")).status, 503);
  assert.deepEqual(f.calls, []);
});

test("student sessions cannot trigger live speech generation", async () => {
  const f = fixture({ user: { id: "synthetic-student", app_role: "student" } });
  assert.equal((await f.request("worked-guli-1")).status, 410);
  assert.deepEqual(f.calls, []);
});

test("a managed transport failure tries the second model with the same Leda voice and preserves preview scope", async () => {
  const f = fixture({ failFirstGateway: true });
  const response = await f.request("worked-guli-1");
  assert.equal(response.status, 200);
  assert.equal((await response.json()).voiceVariant, "leda");
  assert.equal(f.calls[2].body.model, "google/gemini-3.8-flash-lite-tts");
  assert.equal(f.calls[2].body.voice, "Leda");
  assert.equal(f.calls[2].headers["x-mock-preview-state"], "preview");
  assert.match(f.warnings.join(" "), /gateway transport failed/);
  assert.doesNotMatch(f.warnings.join(" "), /mock-gateway|Lihat bekas Adam/);
  assert.equal(f.sunnyCalls(), 0);
});

test("Year 1 teacher prompt enforces 8-12 word cognitive load, Malaysian vocabulary, CPA diagrams, and non-cloned 10-question distribution", async () => {
  const promptSrc = await readFile(new URL("../src/services/aiContentFiller.js", import.meta.url), "utf8");
  assert.match(promptSrc, /8[–-]12 patah perkataan/);
  assert.match(promptSrc, /keranjang\/apel/);
  assert.match(promptSrc, /Agihkan correct_index secara seimbang merentasi 0, 1, 2 dan 3/);
  assert.match(promptSrc, /DILARANG mengulang templat ayat soalan yang sama dengan hanya menukar nama watak/);
  assert.match(promptSrc, /concept_cpa\.concrete\.visual, concept_cpa\.pictorial\.visual dan worked_example\.visual/);
});
