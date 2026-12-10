export const NUMBER_YEAR = "Tahun 1";
export const NUMBER_CHAPTER = "Nombor hingga 100";
export const NUMBER_REVIEW = Object.freeze({
  "Banyak dan Sedikit": { mode:"curated", id:"compare" },
  "Kenali 1 hingga 10": { mode:"published", id:"6b17fb6747998697494cbba2", mission:"ten", version:"6b17fb67591cfd1d95500fdf" },
  "Kenali Sifar": { mode:"published", id:"6b0f56ff80badfbfdf2a8fbf", mission:"zero", version:"6b17f273a2491551259fb410" },
  "Tulis 0 hingga 10": { mode:"batch", id:"write" },
  "Kombinasi Nombor": { mode:"batch", id:"combine" },
  "Kenali 11 hingga 20": { mode:"published", id:"6b1809819764159d77cc0d40", mission:"twenty", version:"6b1809820c1d087dc462b669" },
  "Tulis 11 hingga 20": { mode:"published", id:"6b189fbc3d6ad874a6fdb23c", mission:"writeTwenty", version:"6b189fbc0d3fe038c9ef83f2" },
  "Kenali 21 hingga 100": { mode:"branch", id:"hundred" },
  "Kenali Nilai Tempat dan Nilai Digit": { mode:"branch", id:"place" },
  "Lebih atau Kurang": { mode:"branch", id:"more" },
  "Susunan Nombor": { mode:"branch", id:"order" },
  "Pola Nombor": { mode:"branch", id:"pattern" },
  "Kenali Anggaran": { mode:"branch", id:"estimate" },
  "Kenali Bundar": { mode:"curated", id:"round" },
  "Selesaikan": { mode:"batch", id:"solve" }
});
// This is the editor's checklist, not a production or TTS permission.
export const NUMBER_REVIEW_STORAGE = "studyquest:number-review:2026-12-09-illustrated-v1";
export function readNumberReviewMarks(storage) {
  try {
    const saved = JSON.parse(storage.getItem(NUMBER_REVIEW_STORAGE));
    return Array.isArray(saved) ? [...new Set(saved.filter(name => Object.hasOwn(NUMBER_REVIEW, name)))] : [];
  } catch {
    return [];
  }
}
export function saveNumberReviewMarks(storage, marks) {
  try {
    storage.setItem(NUMBER_REVIEW_STORAGE, JSON.stringify(marks));
    return true;
  } catch {
    return false;
  }
}

export const NUMBER_LABELS = Object.freeze({published:"Versi terbit · pratonton",batch:"Draf Test Data",branch:"Draf semakan cabang",curated:"Draf adaptasi modul"});
export const numberReviewEntry = entry => entry?.year===NUMBER_YEAR && entry?.topic_name===NUMBER_CHAPTER && Object.hasOwn(NUMBER_REVIEW, entry.subtopic_name) ? NUMBER_REVIEW[entry.subtopic_name] : null;
export const publishedReviewPath = ({ id, version })=>"/study/6a3f275441dc4ee0d0d5abe9/6a67751abb108f8219842e83?lessonId="+encodeURIComponent(id)+"&lesson_version_id="+encodeURIComponent(version)+"&published_preview=1";
export {practiceQuestions} from "../../base44/shared/numberCuratedQuestions.mjs";
