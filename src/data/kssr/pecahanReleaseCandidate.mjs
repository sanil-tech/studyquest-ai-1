import { FRAC_CHAPTER, FRAC_STOPS } from "./pecahanTahun1.mjs";
import { pecahanLedaPlan } from "./pecahanLedaPlan.mjs";
import { publicMissionAudioUrl } from "../../../base44/shared/numberMissionSuccess.mjs";

const APP = "6a3f271e41dc4ee0d0d5abdf";
export const PECAHAN_RELEASE_MISSIONS = Object.freeze(["satu-perdua","satu-perempat","dua-tiga-perempat"]);
const validIds = new Set(pecahanLedaPlan.map(row => row.id));

/** Build a reviewed-content snapshot, not a deployment. There is no write against pupil or production data. */
export function buildPecahanReleaseCandidate({ clips = {}, narration } = {}) {
  if (narration !== "leda-static" && narration !== "visual-only") throw Error("Nyatakan pilihan audio.");
  if (!clips || typeof clips !== "object" || Array.isArray(clips)) throw Error("Pemetaan audio tidak sah.");
  if (Object.keys(clips).some(id => !validIds.has(id))) throw Error("Klip di luar skop tiga misi.");
  if (FRAC_CHAPTER.map(x=>x.id).join() !== PECAHAN_RELEASE_MISSIONS.join()) throw Error("Urutan misi berubah.");
  return {
    format:"studyquest-pecahan-release-candidate-v1",
    status:"draft",
    program:"pengayaan-tahun-1",
    narration,
    stops:[...FRAC_STOPS],
    missions:FRAC_CHAPTER.map(({id,title,sp,opening,ending,teach,practice,cards,core,bonus})=>{
      const rows=pecahanLedaPlan.filter(row=>row.mission===id);
      if(core.length!==5||bonus.length!==5||!teach.length||!cards.length) throw Error(id+" belum lengkap.");
      const audio=narration==="visual-only"?undefined:Object.fromEntries(rows.map(row=>{
        const file=clips[row.id];
        if (!file || file.script !== row.script || file.voice !== "leda" ||
          file.locale !== "ms-MY" || !publicMissionAudioUrl(file.url, APP))
          throw Error("Klip belum sah: "+row.id);
        return [row.slot,file.url];
      }));
      return {id,title,sp,opening,ending,teach,practice,cards,core,bonus,...(audio?{audio}:{})};
    }),
  };
}
