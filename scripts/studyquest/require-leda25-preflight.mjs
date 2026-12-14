import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";

export const LEDA_25_MODEL = "gemini_2_5_flash_tts";

export function assertLeda25Preflight(estimate) {
  if (estimate?.dry_run !== true || estimate.model !== LEDA_25_MODEL) {
    throw new Error("Penjanaan dihentikan: Base44 tidak mengesahkan Leda 2.5; tiada pertukaran model dibenarkan.");
  }
  if (!Number.isFinite(estimate.usage?.credits) || estimate.usage.credits < 0) {
    throw new Error("Anggaran kredit Base44 tidak sah; jangan jana klip.");
  }
  return { model: LEDA_25_MODEL, voice: "Leda", response_format: "wav" };
}

// Pass only the JSON response of the same Base44 speech request with dry_run:true.
// A preflight checks model choice. It does not buy credits, generate, or deploy.
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const estimate = JSON.parse(readFileSync(process.argv[2] ?? 0, "utf8"));
    console.log(JSON.stringify(assertLeda25Preflight(estimate)));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
