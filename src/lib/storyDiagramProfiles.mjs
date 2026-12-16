// Existing Studio adapters are selected explicitly; unavailable branches fail closed.
const common=["src/data/kssr/draftStudioAdapter.mjs","src/lib/storyDiagramContracts.mjs","src/lib/storyDiagramPreflight.mjs","src/lib/storyDiagramProfiles.mjs","src/components/lesson/StudioDraftJourney.jsx","src/components/lesson/SpokenChoiceButtons.jsx","src/lib/spokenChoicePlan.mjs","src/index.css"];
const path="src/components/lesson/";
export const preflightProfiles={
 5:{topic:"Masa dan Waktu",skTitle:"Masa dan Waktu",diagrams:"masa-v1",renderer:[...common,path+"KenaliWaktuDial.jsx",path+"KenaliWaktuAssessmentVisual.jsx"]},
 6:{topic:"Panjang, Jisim dan Isi Padu Cecair",skTitle:"Unit Bukan Piawai",diagrams:"sukatan-v1",renderer:[...common,...["SukatanDiagram.jsx","SukatanStoryHero.jsx","SukatanBodyVisual.jsx","Jisim3DProps.jsx","jisim3DAtlas.mjs","sukatanVisualCue.css","sukatanBodyArt.mjs","sukatanStoryDraftArt.mjs"].map(x=>path+x),...["bab6StoryPreflight.mjs","bab6EffectivePreview.mjs","bab6EffectivePreflight.mjs","applyBab6StudioAudioCorrections.mjs","bab6JisimFruitStory.mjs","bab6RibbonPracticePreview.mjs","bab6InteractionAudio.mjs","studioCubaPraise.mjs"].map(x=>"src/data/kssr/"+x),"src/lib/sukatanMassPreview.mjs","src/lib/sukatanIndependentMeasure.mjs","tailwind.config.js","vite.config.js"]},
 7:{topic:"Bentuk",skTitle:"Bentuk",diagrams:"bentuk-v1",renderer:[...common,path+"BentukDiagram.jsx",path+"BentukStoryHero.jsx"]},
 8:{topic:"Data",skTitle:"Data",diagrams:"data-v1",renderer:[...common,path+"DataDiagram.jsx",path+"DataStoryHero.jsx"]},
};
export const profileForDiagrams=diagrams=>Object.values(preflightProfiles).find(f=>f.diagrams===diagrams);
