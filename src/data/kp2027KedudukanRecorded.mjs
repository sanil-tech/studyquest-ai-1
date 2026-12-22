import {susunanRecorded} from "./kp2027SusunanRecorded.mjs";
import {wrong,bonusIntro} from "../../base44/shared/kp2027KedudukanModel.mjs";
export const kedudukanRecorded=Object.freeze(Object.fromEntries([wrong,bonusIntro].filter(text=>susunanRecorded[text]?.url).map(text=>[text,susunanRecorded[text]])));
