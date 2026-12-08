import { createClientFromRequest } from "npm:@base44/sdk";
const script = "Jom, adik! Tengok pinggan Sara. Pinggan itu kosong. Cuba kira, berapa keping biskut yang ada? Pilihan jawapan. Tiga. Sifar. Satu. Dua.";
let sample: Promise<{ audioBase64: string; credits: string | null; signedUrl: string | null; sha256: string }> | undefined;
Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return Response.json({ error: "Method not allowed." }, { status: 405 });
  const base44 = createClientFromRequest(req);
  const user = await base44.auth.me().catch(() => null);
  if (user?.role !== "admin") return Response.json({ error: "Admin access required." }, { status: 403 });
  try {
    sample ??= (async () => {
      const { baseURL, token, headers } = base44.asServiceRole.aiGateway.connection();
      const res = await fetch(baseURL.replace(/\/+$/, "") + "/audio/speech", {
        method: "POST",
        headers: { ...headers, Authorization: "Bearer " + token, "Content-Type": "application/json" },
        signal: AbortSignal.timeout(25000),
        body: JSON.stringify({ model: "gemini_2_5_flash_tts", voice: "Leda", input: script, response_format: "wav" }),
      });
      if (!res.ok) {
        let code = "";
        try { code = String((await res.json())?.error?.code || ""); } catch { /* status alone is sufficient */ }
        throw new Error("Gateway HTTP " + res.status + (/[a-z_0-9]{1,80}/i.test(code) && /^[a-z_0-9]+$/i.test(code) ? " (" + code + ")" : ""));
      }
      const bytes = new Uint8Array(await res.arrayBuffer());
      const magic = (at: number) => String.fromCharCode(...bytes.subarray(at, at + 4));
      if (bytes.length <= 44 || magic(0) !== "RIFF" || magic(8) !== "WAVE") throw new Error("Gateway did not return a valid WAV.");
      let raw = "";
      for (let i = 0; i < bytes.length; i += 8192) raw += String.fromCharCode(...bytes.subarray(i, i + 8192));
      const hash = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
      const sha256 = Array.from(hash, (n) => n.toString(16).padStart(2, "0")).join("");
      let signedUrl: string | null = null;
      try {
        const core = base44.asServiceRole.integrations.Core;
        const stored = await core.UploadPrivateFile({
          file: new File([bytes], "Kenali-Sifar-Leda-Ceria.wav", { type: "audio/wav" }),
        });
        if (stored?.file_uri) {
          const signed = await core.CreateFileSignedUrl({ file_uri: stored.file_uri, expires_in: 900 });
          signedUrl = signed?.signed_url ?? null;
        }
      } catch {
        // Retain the WAV in the response even if storage is unavailable.
      }
      return { audioBase64: btoa(raw), credits: res.headers.get("x-base44-credits"), signedUrl, sha256 };
    })();
    return Response.json(await sample);
  } catch (error) {
    const reason = error instanceof Error && /^Gateway (?:HTTP|did not)/.test(error.message) ? error.message : "Gateway connection failed.";
    return Response.json({ reason });
  }
});
