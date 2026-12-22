import Kp2027KedudukanDraft from "@/components/lesson/Kp2027KedudukanDraft";
import {isPublishedKedudukan} from "../../base44/shared/kp2027KedudukanRelease.mjs";
import Kp2027SusunanDraft from "@/components/lesson/Kp2027SusunanDraft";
import {isPublishedSusunan} from "../../base44/shared/kp2027SusunanRelease.mjs";
import {PECAHAN_TOPIC,PECAHAN_MISSIONS} from "../../base44/shared/pecahanProgress.mjs";
import {ADD_SUB_CHAPTER} from "@/data/kssr/tambahTolakTahun1.mjs";
import {NumberClosingRewardContext} from "@/lib/numberClosingRewardContext";
import {nextPublishedNumberSibling} from "@/lib/numberLiveCatalog.mjs";
import {ADD_SUB_PUBLISHED_IDS} from "../../base44/shared/reviewedAddSubPublishedIds.mjs";
import PublishedAddSubStudent from "@/components/lesson/PublishedAddSubStudent";
import {ADD_SUB_TOPIC,ADD_SUB_SUBJECT,verifiedAddSubMarker} from "../../base44/shared/reviewedAddSubRelease.mjs";
import {MissionNicknameContext} from "@/components/lesson/SukuMissionPersonal";
import {missionNicknameForUser} from "@/lib/sukuMissionCopy.mjs";
import ReviewedNumberStudent from "@/components/lesson/ReviewedNumberStudent";
import ReviewedNumberPublishPanel from "@/components/admin/ReviewedNumberPublishPanel";
import BanyakSedikitStudent from "@/components/lesson/BanyakSedikitStudent";
import {missionMapPath} from "@/lib/missionMapNavigation.mjs";
import {NUMBER_PRODUCTION_TOPIC,readReviewedNumberRelease} from "../../base44/shared/reviewedNumberRelease.mjs";
// src/pages/LessonPage.jsx
import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, useLocation, Navigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { getActiveStudentId } from "@/lib/rewardSystem";
import { processReward } from "@/lib/rewardEngine";
import { personalize, resolveStudentName } from "@/lib/personalize";
import { useAuth } from "@/lib/AuthContext";
import { getChildSessionToken } from "@/lib/childSessionToken";
import {
  Leaf,
  Loader2,
  ArrowLeft,
  Volume2,
  Star,
  Trophy
} from "lucide-react";
import confetti from "canvas-confetti";
import { motion, AnimatePresence } from "framer-motion";
import BlockRenderer, { bersihkanTeksUntukSuara } from "@/components/lesson/BlockRenderer";
import LessonShellRenderer from "@/components/lesson/LessonShellRenderer";
import TulisTwentyJourney from "@/components/lesson/TulisTwentyJourney";
import { TULIS_LIVE_NAME, TULIS_LIVE_TOPIC, readTulisRows } from "../../base44/shared/tulisTwentyRelease.mjs";
import Kp2027CompareReview from "@/components/lesson/Kp2027CompareReview";
import {isPublishedBanding} from "../../base44/shared/kp2027CompareRelease.mjs";
import Kp2027HundredReview from "@/components/lesson/Kp2027HundredReview";
import {isKp2027HundredSlot} from "@/lib/kp2027HundredDraft.mjs";
import KenaliTwentyJourney from "@/components/lesson/KenaliTwentyJourney";
import { Kp2027TwentyStudent } from "@/components/lesson/Kp2027TwentyReview";
import {isTulisKp2027Slot,TULIS_KP2027_OPENING,TULIS_KP2027_ORDER} from "@/lib/kp2027TulisTwentyRecorded.mjs";
import { TULIS_LESSON_ID } from "@/lib/tulisTwentyCatalogStatus.mjs";
import { TWENTY_NAME, twentyPublishedView } from "../../base44/shared/kenaliTwentyLearning.mjs";
import KenaliTenJourney from "@/components/lesson/KenaliTenJourney";
import Kp2027KenaliSembilanPage from "@/pages/Kp2027KenaliSembilanPage";
import Kp2027SifarSepuluhPage from "@/pages/Kp2027SifarSepuluhPage";
import { KP2027_KENALI_TITLE, KP2027_LABEL, isKp2027KenaliSlot, isKp2027SifarSlot, SIFAR_SEPULUH_TITLE } from "@/lib/kp2027KenaliRoute.mjs";
import { TEN_REVISION } from "../../base44/shared/kenaliTenLearning.mjs";
import { TEN_LESSON_NAME, studioBlockContent } from "../../base44/shared/studioSubtopicDraft.mjs";
import { isKenaliSifarStory } from "@/lib/kenaliSifarStory";
import { getSampleKSSRLesson } from "@/services/generateKSSRContent";
import { findCuratedMathYear1Lesson } from "@/data/kssr/matematikTahun1";
import { studioMedia, STUDIO_VERIFIED_FORMAT, STUDIO_SUKATAN_TOPIC } from "../../base44/shared/studioVerifiedContracts.mjs";
import AITutorPanel from "@/components/tutor/AITutorPanel";
import { initializeTutorContext } from "@/services/aiTutorService";
import { logTutorInteraction } from "@/services/database/tutorRepository";
import { speakAsTeacher, stopTeacherVoice } from "@/lib/teacherVoice";

// WORLD THEMES
const WORLD_THEMES = {
  default: {
    name: "Hutan Ilmu",
    mascotName: "Suku Penyu",
    emoji: "🐢",
    bgGradient: "bg-[#F7F8F4]",
    cardBg: "bg-white border-[#DEE3D8] text-[#10261F]",
    accentColor: "bg-[#133E30] hover:bg-[#1A5240] text-white",
    badgeBg: "bg-[#EDF4F0] text-[#133E30] border-[#D4E2DA]"
  }
};

const V2_BLOCK_TYPES = new Set([
  "STORY_HOOK", "LEARNING_OBJECTIVE", "CONCEPT_CPA",
  "WORKED_EXAMPLE", "INTERACTIVE_PRACTICE", "KNOWLEDGE_CHECK",
  "KEY_TAKEAWAY", "MISSION_COMPLETE"
]);

export default function LessonPage() {
  const { subjectId, topicId } = useParams();
  const {pathname,search}=useLocation();
  const params=new URLSearchParams(search);
  if(topicId===PECAHAN_TOPIC&&params.get("preview")!=="true"&&params.get("published_preview")!=="1"){
    const selected=params.get("lessonId")||params.get("lesson_id"), version=params.get("lesson_version_id")||params.get("versionId");
    const entry=Object.entries(PECAHAN_MISSIONS).find(([,m])=>m.lessonId===selected||m.versionId===version);
    return <Navigate replace to={entry?"/study/pecahan?misi="+entry[0]:"/study/pecahan"}/>;
  }
  if(topicId==="6a67751abb108f8219842e85"&&params.get("preview")!=="true"&&params.get("published_preview")!=="1"){
    const ids={"6b1c9e2270eeefeff72c9606":"kenali-wang","6b1c9e596146ee93b129f564":"kenali-wang","6b1c9e2270eeefeff72c9607":"nilai-wang","6b1c9e596146ee93b129f565":"nilai-wang","6b1c9e2270eeefeff72c9608":"tukar-wang","6b1c9e596146ee93b129f566":"tukar-wang","6b1c9e2270eeefeff72c9609":"dapat-dan-catat-wang","6b1c9e596146ee93b129f567":"dapat-dan-catat-wang","6b1c9e2270eeefeff72c960a":"selesaikan","6b1c9e596146ee93b129f568":"selesaikan"};
    const selected=params.get("lessonId")||params.get("lesson_id")||params.get("lesson_version_id")||params.get("versionId")||"";
    const mission=Object.hasOwn(ids,selected)?ids[selected]:null;
    return <Navigate replace to={mission?"/study/wang?misi="+mission:"/study/wang"}/>;
  }
  if(topicId===STUDIO_SUKATAN_TOPIC){
    const exactLink=params.get("lessonId")||params.get("lesson_id")||params.get("lesson_version_id")||params.get("versionId");
    if(!exactLink&&params.get("preview")!=="true")return <Navigate replace to={missionMapPath(subjectId,topicId)}/>;
  }
  const explicitlySelected=params.get("lessonId")||params.get("lesson_id")||params.get("lesson_version_id")||params.get("versionId")||params.get("devSample");
  if((topicId===NUMBER_PRODUCTION_TOPIC||topicId===ADD_SUB_TOPIC)&&!explicitlySelected){
    return <Navigate replace to={missionMapPath(subjectId,topicId)}/>;
  }
  if(topicId===ADD_SUB_TOPIC&&subjectId===ADD_SUB_SUBJECT&&params.get("preview")!=="true"&&params.get("published_preview")!=="1"){
    const lessonId=params.get("lessonId")||params.get("lesson_id");
    const route=Object.hasOwn(ADD_SUB_PUBLISHED_IDS,lessonId)?ADD_SUB_PUBLISHED_IDS[lessonId]:null;
    if(route){
      const mode=params.get("ulang")==="1"?"review":params.get("bonus")==="1"?"bonus":"normal";
      return <PinnedAddSubStudent key={route.versionId+":"+mode} route={route} subjectId={subjectId} lessonId={lessonId} mode={mode}/>;
    }
    return <Navigate replace to={missionMapPath(subjectId,topicId)}/>;
  }
  // Changing subtopics unmounts the previous player before its successor can render.
  return <LessonPageContent key={pathname+search}/>;
}

function PinnedAddSubStudent({route,subjectId,lessonId,mode}){
  const {user}=useAuth();
  const navigate=useNavigate();
  const lessonPath="/study/"+subjectId+"/"+ADD_SUB_TOPIC+"?lessonId="+lessonId;
  const current=ADD_SUB_CHAPTER.findIndex(item=>item.id===route.mission);
  const nextMission=current>=0?ADD_SUB_CHAPTER[current+1]?.id:undefined;
  const nextId=nextMission?Object.keys(ADD_SUB_PUBLISHED_IDS).find(id=>ADD_SUB_PUBLISHED_IDS[id].mission===nextMission):undefined;
  const onNext=nextId?()=>navigate("/study/"+subjectId+"/"+ADD_SUB_TOPIC+"?lessonId="+encodeURIComponent(nextId)):undefined;
  return <PublishedAddSubStudent mission={route.mission} lessonVersionId={route.versionId} mode={mode}
    onReview={()=>navigate(lessonPath+"&ulang=1")} onBonus={()=>navigate(lessonPath+"&bonus=1")}
    nickname={missionNicknameForUser(user)} onNext={onNext} onMap={()=>navigate(missionMapPath(subjectId,ADD_SUB_TOPIC))}/>;
}

function LessonPageContent() {
  const { subjectId, topicId } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const isDraftPreview = searchParams.get("preview") === "true";
  const isPublishedPreview = searchParams.get("published_preview") === "1";
  const isPreviewMode = isDraftPreview || isPublishedPreview;
  const previewVersionId = searchParams.get("lesson_version_id") || searchParams.get("versionId");
  const fromAdminIsland=isPublishedPreview&&searchParams.get("asal")==="peta-admin";
  const lessonIdParam = searchParams.get("lessonId") || searchParams.get("lesson_id") || null;
  const devSample = searchParams.get("devSample");

  const [packageData, setPackageData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null); // captures API-level errors
  const [retryCount, setRetryCount] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  
  // New Mission Studio State
  const [currentBlockIndex, setCurrentBlockIndex] = useState(0);
  const [floatingXp, setFloatingXp] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);

  // AI Tutor State
  const [tutorContext, setTutorContext] = useState(null);
  const [tutorVisible, setTutorVisible] = useState(false);
  const [currentMistakeType, setCurrentMistakeType] = useState(null);

  const storageKey = useMemo(
    () => `studyquest_completed_blocks_${lessonIdParam || topicId || subjectId || 'default'}`,
    [lessonIdParam, topicId, subjectId]
  );

  const [completedBlockIds, setCompletedBlockIds] = useState(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [progressState, setProgressState] = useState({
    xp_earned: 0
  });

  useEffect(()=>()=>stopTeacherVoice(),[]);

  // Fetch unified Learning Package
  useEffect(() => {
    let isMounted = true;
    const loadPackage = async () => {
      try {
        setLoading(true);

        if (devSample) {
          const sampleData = getSampleKSSRLesson(devSample);
          if (isMounted) setPackageData(sampleData);
          return;
        }

        setLoadError(null);
        const body = {
          lesson_id: lessonIdParam || undefined,
          topic_id: topicId,
          subject_id: subjectId,
          preview: isDraftPreview && !isPublishedPreview,
          exact_mission: topicId===NUMBER_PRODUCTION_TOPIC && Boolean(lessonIdParam),
          lesson_version_id: previewVersionId,
          child_session_token: getChildSessionToken() || undefined,
        };


        // Reading a specific card is safe to retry; never choose a neighboring mission.
        let res;
        for(let attempt=0;attempt<3&&isMounted;attempt++){
          try {res=await base44.functions.invoke("getLearningPackage",body);break;}
          catch(error){
            if(attempt===2||![429,502,503,504].includes(error?.response?.status)){
              const message=error?.response?.data?.error;
              if(typeof message==="string"&&message.length<240)throw new Error(message);
              throw error;
            }
            await new Promise(resolve=>setTimeout(resolve,attempt===0?600:1500));
          }
        }
        if(!isMounted)return;
        if (res.data?.success && isMounted) {
          if((lessonIdParam&&res.data.lesson?.id!==lessonIdParam)||(previewVersionId&&res.data.version?.id!==previewVersionId)){
            setLoadError({message:"Subtopik yang dipilih belum dapat dimuatkan. Sila cuba lagi."});
            return;
          }
          setPackageData(res.data);
        } else if (isMounted) {
          const errMsg = res.data?.error || "Gagal memuatkan pakej pelajaran.";
          console.warn("[LessonPage] getLearningPackage gagal:", errMsg, res.data?.debug);
          setLoadError({ message: errMsg, debug: res.data?.debug || null });
        }
      } catch (err) {
        console.error("Gagal memuatkan pakej pelajaran:", err);
        if (isMounted) {
          setLoadError({
            message: err?.message || "Ralat rangkaian semasa memuatkan pelajaran. Sila cuba lagi.",
            debug: null,
          });
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadPackage();
    return () => { isMounted = false; };
  }, [subjectId, topicId, lessonIdParam, devSample, isPreviewMode, previewVersionId, isDraftPreview, isPublishedPreview, retryCount]);

  // Extract ordered blocks
  const sortedBlocks = useMemo(() => {
    const rawBlocks = packageData?.content_blocks || [];
    return [...rawBlocks].sort((a, b) => (a.order_number || 0) - (b.order_number || 0));
  }, [packageData]);

  // Curated KSSR Semakan Matematik Tahun 1 fallback when a Tahun 1 Math topic has no published DB version yet
  const curatedMathYear1Fallback = useMemo(() => {
    if (topicId === STUDIO_SUKATAN_TOPIC) return null;
    const subjName = String(packageData?.curriculum_context?.subject_name || "").toLowerCase();
    const formLevel = String(packageData?.curriculum_context?.form_level || "").toLowerCase();
    const topicName = packageData?.curriculum_context?.topic_name || "";
    const isMathYear1 =
      (subjName.includes("matematik") || String(subjectId || "").toLowerCase().includes("math")) &&
      (!formLevel || formLevel.includes("tahun 1") || formLevel === "1");

    if (!isMathYear1) return null;
    return findCuratedMathYear1Lesson({
      topicName,
      subtopic: packageData?.lesson?.topic_name || "",
      spCode: packageData?.lesson?.sp_code || ""
    });
  }, [packageData, subjectId, topicId]);

  // V2 detection: based on data structure (block_type names), NOT version string.
  const isV2Lesson = useMemo(() => {
    if (Array.isArray(packageData?.content_blocks) && packageData.content_blocks.some(b => V2_BLOCK_TYPES.has(b.block_type))) {
      return true;
    }
    if ((!packageData?.content_blocks || packageData.content_blocks.length === 0) && curatedMathYear1Fallback) {
      return true;
    }
    return false;
  }, [packageData, curatedMathYear1Fallback]);

  const v2LessonData = useMemo(() => {
    if (!isV2Lesson) return null;
    if (sortedBlocks.length === 0 && curatedMathYear1Fallback) {
      return curatedMathYear1Fallback;
    }
    if (!packageData) return null;
    // Reconstruct a lesson object compatible with LessonShellRenderer (preserving block_order!)
    return {
      lesson_id: packageData.lesson?.id,
      lesson_version_id: packageData.version?.id,
      audio_manifest: packageData.lesson?.audio_manifest || {},
      meta: {
        subject: packageData.curriculum_context?.subject_name || "",
        grade: packageData.lesson?.year_level || packageData.curriculum_context?.form_level || "Tahun 1",
        topic: packageData.curriculum_context?.topic_name || "",
        title:
          packageData.lesson?.topic_name ||
          packageData.lesson?.title ||
          packageData.curriculum_context?.topic_name ||
          "",
        sp_code:
          packageData.lesson?.sp_code ||
          packageData.curriculum_context?.learning_standard_code ||
          "",
        sk_code: packageData.lesson?.sk_code || "",
        mascot: "Suku Penyu"
      },
      blocks: sortedBlocks.map((b, idx) => ({
        block_order: Number(b.order_number) || idx + 1,
        block_type: b.block_type,
        title: b.title || b.block_type,
        content: b.payload || b.content || {},
        xp_reward: b.xp_reward || 50,
        coin_reward: b.coin_reward || 10
      }))
    };
  }, [isV2Lesson, packageData, sortedBlocks, curatedMathYear1Fallback]);

  const isPublishedKenaliSifar = !isDraftPreview &&
    packageData?.lesson?.status === "published" &&
    Boolean(v2LessonData?.lesson_version_id) &&
    (isKenaliSifarStory(v2LessonData?.meta, {}) || (
      packageData?.lesson?.id === "6b0f56ff80badfbfdf2a8fbf" &&
      packageData?.curriculum_context?.topic_id === "6a67751abb108f8219842e83" &&
      /^(?:tahun\s+)?1$/i.test(packageData?.curriculum_context?.form_level || "") &&
      packageData?.curriculum_context?.subject_name === "Matematik"
    ));

  const isKenaliTenPackage = packageData?.lesson?.topic_name === TEN_LESSON_NAME &&
    packageData?.curriculum_context?.subject_name === "Matematik" &&
    packageData?.curriculum_context?.topic_id === "6a67751abb108f8219842e83" &&
    packageData?.lesson?.year_level === "Tahun 1" &&
    packageData?.lesson?.sp_code === "1.2.1" &&
    (packageData?.lesson?.status === "published" || isDraftPreview) &&
    studioBlockContent(v2LessonData?.blocks?.find(b => b.block_type === "STORY_HOOK")).ten_revision === TEN_REVISION;

  const showKp2027Sifar = !isPreviewMode && isPublishedKenaliSifar && isKp2027SifarSlot(packageData?.lesson?.id,topicId);
  const showKp2027Kenali = !isPreviewMode && isKenaliTenPackage && isKp2027KenaliSlot(packageData?.lesson?.id,topicId);

  const twentyView = useMemo(() => packageData?.lesson?.id === "6b1809819764159d77cc0d40" &&
    packageData?.lesson?.topic_name === TWENTY_NAME && packageData?.curriculum_context?.topic_id === "6a67751abb108f8219842e83"
    ? twentyPublishedView(packageData, sortedBlocks) : {kind:"other"}, [packageData, sortedBlocks]);
  const showKp2027Hundred=isKp2027HundredSlot({lesson:packageData?.lesson,context:packageData?.curriculum_context,version:v2LessonData?.lesson_version_id,topic:topicId,isPreview:isPreviewMode});
  const showKp2027Twenty = !isPreviewMode && topicId===NUMBER_PRODUCTION_TOPIC && twentyView.kind==="twenty";
  const isTulisPackage = packageData?.lesson?.topic_name === TULIS_LIVE_NAME && packageData?.curriculum_context?.topic_id === TULIS_LIVE_TOPIC && packageData?.lesson?.year_level === "Tahun 1" && packageData?.lesson?.sp_code === "1.3.1";
  const showTulisKp2027=isTulisPackage&&isTulisKp2027Slot({lesson:packageData?.lesson,context:packageData?.curriculum_context,version:v2LessonData?.lesson_version_id,topic:topicId,isPreview:isPreviewMode});
  const tulisView = useMemo(()=>isTulisPackage ? readTulisRows(sortedBlocks) : null,[isTulisPackage,sortedBlocks]);
  const reviewedNumberPayload = sortedBlocks.find(b=>b.block_type==="STORY_HOOK")?.payload;
  const showKp2027Susunan=isPublishedSusunan({lesson:packageData?.lesson,context:packageData?.curriculum_context,version:v2LessonData?.lesson_version_id,topic:topicId,isPreview:isPreviewMode,hook:reviewedNumberPayload});
  const showKp2027Kedudukan=isPublishedKedudukan({lesson:packageData?.lesson,context:packageData?.curriculum_context,version:v2LessonData?.lesson_version_id,topic:topicId,isPreview:isPreviewMode,hook:reviewedNumberPayload});
  const showKp2027Banding=isPublishedBanding({lesson:packageData?.lesson,context:packageData?.curriculum_context,version:v2LessonData?.lesson_version_id,topic:topicId,isPreview:isPreviewMode,hook:reviewedNumberPayload});
  const numberRelease = useMemo(()=>{
    const context=packageData?.curriculum_context, lesson=packageData?.lesson;
    const topicAllowed=context?.topic_id===NUMBER_PRODUCTION_TOPIC&&context.subject_name==="Matematik";
    if(!topicAllowed||lesson?.year_level!=="Tahun 1"||
      (!isDraftPreview&&lesson?.status!=="published"))return null;
    const release=readReviewedNumberRelease(reviewedNumberPayload,{title:lesson.topic_name,sp:lesson.sp_code});
    return release?.mission==="compare"&&lesson.id!=="6b1a093fb3ec8e29c8a217a2"?null:release;
  },[packageData,isDraftPreview,reviewedNumberPayload]);
  const rewardActions = (name, lesson_version_id) => {
    if(isPreviewMode)return {};
    const submit=async (mode,answers)=>{
      const child_session_token=getChildSessionToken();
      if(!child_session_token)throw new Error("Sesi murid belum disahkan. Masuk semula melalui Portal Murid dengan PIN murid.");
      const {data}=await base44.functions.invoke(name,{child_session_token,lesson_version_id,mode,answers});
      if(data?.success!==true||(mode==="complete"&&data.completed!==true))throw new Error("Ganjaran belum disimpan. Cuba lagi.");
      return data.reward ? {...data.reward,celebration:data.celebration} : undefined;
    };
    return {onCoreComplete:answers=>submit("complete",answers),onBonusComplete:answers=>submit("bonus",answers)};
  };
  const studioRewardActions = (candidate) => {
    const media=studioMedia(candidate);
    if(media?.format!==STUDIO_VERIFIED_FORMAT)return rewardActions(media?.kind==="sebut-dan-tulis-waktu"?
      "completeSebutWaktuPractice":media?.kind==="kenali-jam-dan-masa"?"completeKenaliJamPractice":"completeKenaliWaktuPractice",candidate.lesson_version_id);
    if(isPreviewMode)return {};
    const submit=async(mode,data)=>{
      const child_session_token=getChildSessionToken();
      if(!child_session_token)throw Error("Sahkan sesi murid.");
      const res=await base44.functions.invoke("completeVerifiedStudioPractice",{mode,child_session_token,lesson_id:candidate.lesson_id,
      lesson_version_id:candidate.lesson_version_id,mission_key:media.kind,...data});
      if(res.data?.success!==true||mode==="complete"&&res.data?.completed!==true)throw Error("Kemajuan belum disahkan.");
      if(mode==="check")return {correct:res.data.correct,feedback:res.data.feedback};
      return res.data.reward?{...res.data.reward,celebration:res.data.celebration}:null;
    };
    return {onCheck:(index,choice)=>submit("check",{index,choice}),onCoreComplete:answers=>submit("complete",{answers}),
      onBonusComplete:answers=>submit("bonus",{answers})};
  };
  const backToMissionMap=()=>navigate(fromAdminIsland?"/admin/content-studio/peta-pulau?bab="+(topicId==="6a67751abb108f8219842e86"?"5":"1"):missionMapPath(subjectId,topicId));
  const totalBlocks = sortedBlocks.length || 1;
  const currentBlock = sortedBlocks[currentBlockIndex] || null;
  const isCurrentBlockCompleted = currentBlock && completedBlockIds.includes(currentBlock.id);

  // Resolve student context
  const { user: currentUser } = useAuth();
  const [completedNumberReview,setCompletedNumberReview]=useState(null);
  const releaseVersionId=numberRelease&&numberRelease.mission!=="compare"?v2LessonData?.lesson_version_id:null;
  const canPublishNumber=isDraftPreview&&!isPublishedPreview&&packageData?.lesson?.status==="draft"&&
    releaseVersionId===previewVersionId&&Boolean(releaseVersionId)&&
    (currentUser?.role==="admin"||currentUser?.app_role==="admin");
  const [completedComparisonReview,setCompletedComparisonReview]=useState(null);
  const [comparisonPublishState,setComparisonPublishState]=useState(null);
  const comparisonVersionId=numberRelease?.mission==="compare"?v2LessonData?.lesson_version_id:null;
  const canPublishComparison=isDraftPreview&&!isPublishedPreview&&packageData?.lesson?.status==="draft"&&
    comparisonVersionId===previewVersionId&&Boolean(comparisonVersionId)&&
    (currentUser?.role==="admin"||currentUser?.app_role==="admin");
  const publishReviewedComparison=async()=>{
    if(!canPublishComparison||completedComparisonReview!==comparisonVersionId||comparisonPublishState?.pending)return;
    setComparisonPublishState({pending:true,version:comparisonVersionId});
    try{
      const actor=await base44.auth.me();
      if(!actor?.id||!(actor.role==="admin"||actor.app_role==="admin"))throw new Error("Sesi pentadbir diperlukan.");
      await base44.entities.LessonVersion.update(comparisonVersionId,{
        preview_status:"APPROVED",preview_checklist_completed:true,review_status:"approved",
        previewed_by:actor.id,previewed_at:new Date().toISOString(),
      });
      const {data}=await base44.functions.invoke("publishLessonVersion",{lesson_version_id:comparisonVersionId});
      if(data?.success!==true)throw new Error(data?.error||"Versi belum diterbitkan.");
      setComparisonPublishState({done:true,version:comparisonVersionId});
    }catch(e){
      const details=e?.response?.data;
      setComparisonPublishState({error:[details?.error||e?.message,...(details?.missing??[])].filter(Boolean).join(" "),version:comparisonVersionId});
    }
  };
  const studentData = useMemo(() => {
    let cachedChild = null;
    try {
      const cachedStr = localStorage.getItem("active_child");
      if (cachedStr) cachedChild = JSON.parse(cachedStr);
    } catch {}
    return cachedChild || packageData?.student_context || currentUser;
  }, [packageData, currentUser]);

  const studentName = useMemo(() => {
    return resolveStudentName(studentData, currentUser) || "Pengembara";
  }, [studentData, currentUser]);

  const triggerConfetti = () => confetti({ particleCount: 120, spread: 70, origin: { y: 0.6 } });

  const handleBlockComplete = async (blockId, blockType) => {
    if (!blockId || completedBlockIds.includes(blockId)) return;

    const nextCompleted = Array.from(new Set([...completedBlockIds, blockId]));
    setCompletedBlockIds(nextCompleted);
    
    if (!isPreviewMode) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(nextCompleted));
      } catch {}

      setProgressState((prev) => ({
        ...prev,
        xp_earned: prev.xp_earned + 50
      }));

      const studentId = await getActiveStudentId();
      if (studentId) {
        await processReward(studentId, {
          activityType: "lesson_complete",
          referenceId: `${topicId}_${blockId}`,
          referenceName: `Mission Block ${blockId}`,
          subjectName: packageData?.curriculum_context?.subject_name || "DSKP",
          reason: "Misi Kembara Selesai"
        }).catch(() => {});

        const lessonId = packageData?.lesson?.id || topicId;
        const isAllComplete = nextCompleted.length >= sortedBlocks.length && sortedBlocks.length > 0;
        if (lessonId) {
          const existingProg = await base44.entities.LessonProgress.filter({
            student_id: studentId,
            lesson_id: lessonId,
          }).catch(() => []);
          const nowIso = new Date().toISOString();
          if (existingProg && existingProg.length > 0) {
            await base44.entities.LessonProgress.update(existingProg[0].id, {
              completion_status: isAllComplete ? "completed" : "in_progress",
              ...(isAllComplete ? { completed_at: nowIso } : {}),
            }).catch(() => {});
          } else {
            await base44.entities.LessonProgress.create({
              student_id: studentId,
              lesson_id: lessonId,
              sp_code: currentBlock?.sp_code || packageData?.lesson?.sp_code || "",
              completion_status: isAllComplete ? "completed" : "in_progress",
              ...(isAllComplete ? { completed_at: nowIso } : {}),
            }).catch(() => {});
          }
        }
      }
    }

    setFloatingXp(true);
    setTimeout(() => setFloatingXp(false), 2000);
    triggerConfetti();
  };

  const handleMistake = async (mistakeType) => {
    setCurrentMistakeType(mistakeType);
    setTutorVisible(true);
    
    if (!tutorContext) {
      const studentId = await getActiveStudentId();
      const spCode = currentBlock?.sp_code || "SP_MOCK";
      const ctx = await initializeTutorContext(studentId, spCode);
      setTutorContext(ctx);
    }

    try {
      const studentId = await getActiveStudentId();
      if (studentId) {
        await logTutorInteraction({
          studentId,
          spCode: currentBlock?.sp_code || "SP_MOCK",
          questionId: currentBlock?.id,
          mistakeType,
          timestamp: new Date().toISOString()
        });
      }
    } catch (err) {
      console.error("Failed to log tutor interaction", err);
    }
  };

  const handleNextCard = () => {
    if (currentBlockIndex < totalBlocks - 1) {
      setCurrentBlockIndex(prev => prev + 1);
    } else {
      // Trigger Victory Modal on last block
      setShowCelebration(true);
      confetti({ particleCount: 300, spread: 120, origin: { y: 0.5 } });
    }
  };

  const handleSpeech = async (text) => {
    if (isSpeaking) {
      stopTeacherVoice();
      setIsSpeaking(false);
      return;
    }
    const cleanText = bersihkanTeksUntukSuara(personalize(text, studentName, currentUser));
    setIsSpeaking(true);
    try {
      await speakAsTeacher({
        id: `lesson-page-card-${currentBlockIndex}`,
        text: cleanText,
        studentName,
        ageTierId: "early_primary",
        mode: "note",
      });
    } finally {
      setIsSpeaking(false);
    }
  };

  const renderStars = () => {
    const progress = (currentBlockIndex) / totalBlocks;
    const stars = [false, false, false];
    if (progress >= 0.33 || currentBlockIndex > 0) stars[0] = true;
    if (progress >= 0.66) stars[1] = true;
    if (currentBlockIndex === totalBlocks - 1 && isCurrentBlockCompleted) {
      stars[2] = true;
    }
    return (
      <div className="flex gap-1.5">
        {stars.map((filled, i) => (
          <Star
            key={i}
            className={`w-7 h-7 sm:w-8 sm:h-8 transition-colors duration-300 ${filled ? "fill-amber-400 text-amber-500" : "fill-[#EFF4F0] text-[#DEE3D8]"}`}
          />
        ))}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#F7F8F4] text-[#10261F]">
        <Loader2 className="w-10 h-10 text-[#133E30] animate-spin" />
        <p className="mt-4 font-heading font-semibold text-[#586D65] text-sm">Membuka Studio Pelajaran...</p>
      </div>
    );
  }

  const worldTheme = WORLD_THEMES.default;

  // ──────────────────────────────────────────────────────────────
  // ERROR STATE: API returned success:false
  // ──────────────────────────────────────────────────────────────
  if (loadError) {
    return (
      <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] flex flex-col items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-rose-200 rounded-2xl p-8 text-center space-y-5 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <div className="text-4xl">🚧</div>
          <h2 className="text-xl font-heading font-bold text-rose-700">Kandungan Tidak Dapat Dimuatkan</h2>
          <p className="text-sm text-[#586D65]">{loadError.message}</p>
          {loadError.debug && (
            <details className="text-left">
              <summary className="text-xs text-[#586D65] cursor-pointer">Maklumat diagnostik</summary>
              <pre className="text-[10px] text-[#586D65] mt-2 overflow-auto max-h-40 bg-[#F7F8F4] p-2 rounded-lg">
                {JSON.stringify(loadError.debug, null, 2)}
              </pre>
            </details>
          )}
          <div className="flex gap-3">
            <button
              onClick={() => setRetryCount((c) => c + 1)}
              className="flex-1 h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors"
            >
              Cuba Semula
            </button>
            <button
              onClick={() => navigate(`/study/${subjectId || ''}`)}
              className="flex-1 h-11 bg-white hover:bg-[#EFF4F0] text-[#133E30] font-semibold text-sm rounded-xl border border-[#DEE3D8] transition-colors"
            >
              Kembali
            </button>
          </div>
        </div>
      </div>
    );
  }

  if(topicId===ADD_SUB_TOPIC&&!isDraftPreview) {
    const header=sortedBlocks.find(b=>b.block_type==="STORY_HOOK");
    const mission=packageData?.lesson?.status==="published"&&packageData?.lesson?.year_level==="Tahun 1"
      ?verifiedAddSubMarker({...packageData.lesson,topic_id:packageData.curriculum_context?.topic_id,subject_name:packageData.curriculum_context?.subject_name},header?.payload)
      :null;
    if(mission&&packageData.version?.id)return <PublishedAddSubStudent mission={mission} lessonVersionId={packageData.version.id}
      nickname={missionNicknameForUser(currentUser,isPreviewMode)} onMap={backToMissionMap}/>;
    return <section role="status" className="mx-auto max-w-xl rounded-2xl bg-white p-5">
      <p>Subtopik ini belum tersedia.</p>
      <button type="button" className="mt-3 min-h-11 rounded-xl bg-emerald-900 px-4 font-bold text-white" onClick={backToMissionMap}>Kembali ke peta</button>
    </section>;
  }

  // ──────────────────────────────────────────────────────────────
  // V2.0 LESSON SHELL — structure-based detection (not version string)
  // isV2Lesson & v2LessonData are computed via useMemo above.
  // ──────────────────────────────────────────────────────────────
  if (isV2Lesson && v2LessonData?.blocks?.length > 0) {
    const siblingLessons = Array.isArray(packageData?.sibling_lessons)
      ? packageData.sibling_lessons
      : [];
    const activeLessonId = packageData?.lesson?.id || lessonIdParam;
    const nextNumber=topicId===NUMBER_PRODUCTION_TOPIC&&!isPreviewMode?nextPublishedNumberSibling(siblingLessons,activeLessonId):null;
    const onNextNumber=nextNumber?()=>navigate(`/study/${subjectId}/${topicId}?lessonId=${encodeURIComponent(nextNumber.id)}`):undefined;

    return (
      <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] pb-16">
        {isPreviewMode && (
          <div className="bg-amber-50 border-b border-amber-200 text-amber-800 px-4 py-2.5 font-semibold text-xs text-center w-full">
            Mod Pratonton Admin · {isPublishedPreview?"Salinan pelajaran terbit.":"Draf pelajaran."} Simpanan dan XP dinyahaktifkan.
          </div>
        )}
        <div className="max-w-3xl mx-auto px-4 pt-5 pb-2">
          {topicId===NUMBER_PRODUCTION_TOPIC&&packageData?.lesson?.topic_name&&<h1 className="mb-2 text-xl font-extrabold" data-active-mission>{showKp2027Kenali?KP2027_KENALI_TITLE:showKp2027Sifar?SIFAR_SEPULUH_TITLE:packageData.lesson.topic_name.split(" — ").at(-1)}</h1>}
          {(showKp2027Kenali||showKp2027Sifar||showKp2027Twenty||showKp2027Hundred||showKp2027Banding||showKp2027Susunan||showKp2027Kedudukan)&&<p className="mb-2 text-xs font-semibold text-emerald-900">{KP2027_LABEL}</p>}
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <button
              type="button"
              onClick={backToMissionMap}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#586D65] hover:text-[#133E30] transition-colors whitespace-nowrap"
            >
              <ArrowLeft className="w-4 h-4" /> Kembali ke Senarai Topik
            </button>

            {topicId!==NUMBER_PRODUCTION_TOPIC&&siblingLessons.length > 1 && (
              <div className="flex flex-wrap items-center gap-1.5">
                {siblingLessons.map((sib, idx) => {
                  const isCurrent = sib.id === activeLessonId;
                  const label = sib.sp_code ? `SP ${sib.sp_code}` : `Subtopik ${idx + 1}`;
                  return (
                    <button
                      key={sib.id}
                      type="button"
                      onClick={() =>
                        navigate(
                          `/study/${subjectId || ""}/${topicId || ""}?lessonId=${sib.id}${
                            isPreviewMode ? "&preview=true" : ""
                          }`
                        )
                      }
                      className={`px-2.5 py-1 rounded-lg border text-xs font-semibold transition-colors whitespace-nowrap ${
                        isCurrent
                          ? "bg-[#133E30] border-[#133E30] text-white"
                          : "bg-white border-[#DEE3D8] text-[#586D65] hover:border-[#133E30] hover:text-[#133E30]"
                      }`}
                      title={sib.title || label}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
          {canPublishComparison&&<aside className="m-4 rounded-xl border border-amber-200 bg-amber-50 p-4" aria-label="Semakan penerbitan pentadbir">
            <p className="font-semibold">Pratonton draf Banyak dan Sedikit</p>
            <p className="text-sm">Semak gambar, dengar audio dan lengkapkan lima soalan teras serta lima bonus sebelum meluluskan versi ini.</p>
            {completedComparisonReview===comparisonVersionId&&<button type="button" className="mt-2 rounded-lg bg-emerald-900 px-3 py-2 text-white" disabled={comparisonPublishState?.pending||comparisonPublishState?.done} onClick={publishReviewedComparison}>Luluskan dan terbitkan versi ini</button>}
            {comparisonPublishState?.version===comparisonVersionId&&comparisonPublishState?.error&&<p role="alert">{comparisonPublishState.error}</p>}
            {comparisonPublishState?.version===comparisonVersionId&&comparisonPublishState?.done&&<p role="status">Versi ini diterbitkan kepada murid.</p>}
          </aside>}
          {canPublishNumber&&<ReviewedNumberPublishPanel key={releaseVersionId} versionId={releaseVersionId} title={numberRelease.name} reviewComplete={completedNumberReview===releaseVersionId}/>}
          <MissionNicknameContext.Provider value={missionNicknameForUser(currentUser,isPreviewMode)}>
          <NumberClosingRewardContext.Provider value={{onNext:onNextNumber}}>
          {showKp2027Kedudukan ? <Kp2027KedudukanDraft key={v2LessonData.lesson_version_id} live onMap={backToMissionMap} onNext={onNextNumber} {...rewardActions("completeKedudukanPractice",v2LessonData.lesson_version_id)}/> : showKp2027Susunan ? <Kp2027SusunanDraft key={v2LessonData.lesson_version_id} live onMap={backToMissionMap} onNext={onNextNumber} {...rewardActions("completeSusunanPractice",v2LessonData.lesson_version_id)}/> : showKp2027Banding ? <Kp2027CompareReview key={v2LessonData.lesson_version_id} onMap={backToMissionMap} onNext={onNextNumber} {...rewardActions("completeBanyakSedikitPractice",v2LessonData.lesson_version_id)}/> : showKp2027Hundred ? <Kp2027HundredReview key={v2LessonData.lesson_version_id} onMap={backToMissionMap} onNextLesson={onNextNumber}/> : releaseVersionId ? <ReviewedNumberStudent key={releaseVersionId} release={numberRelease} onMap={backToMissionMap} onNext={onNextNumber}
            onReviewComplete={canPublishNumber?()=>setCompletedNumberReview(releaseVersionId):undefined}
            {...rewardActions("completeReviewedNumberPractice",releaseVersionId)}/> : numberRelease?.mission==="compare" ? (
            <BanyakSedikitStudent key={v2LessonData.lesson_version_id} release={numberRelease} onMap={backToMissionMap} onNext={onNextNumber}
              onReviewComplete={canPublishComparison?()=>setCompletedComparisonReview(comparisonVersionId):undefined}
              {...rewardActions("completeBanyakSedikitPractice",v2LessonData.lesson_version_id)}/>) : isTulisPackage ? (tulisView ? (
            <TulisTwentyJourney key={v2LessonData.lesson_version_id} onMap={isPreviewMode?undefined:backToMissionMap} blocks={tulisView.blocks} sukuAudio={tulisView.sukuAudio} preview={isPreviewMode}
              opening={showTulisKp2027?TULIS_KP2027_OPENING:undefined} workedExampleOrder={showTulisKp2027?TULIS_KP2027_ORDER:undefined}
              {...rewardActions("completeTulisTwentyPractice",v2LessonData.lesson_version_id)}/>
          ) : <p role="status">Pengembaraan Tulis 11 hingga 20 belum tersedia.</p>) : showKp2027Twenty ? (
            <Kp2027TwentyStudent key={v2LessonData.lesson_version_id} mapTo={missionMapPath(subjectId,topicId)}
              writingTo={`/study/${subjectId}/${topicId}?lessonId=${TULIS_LESSON_ID}`}/>
          ) : twentyView.kind === "twenty" ? (
            <KenaliTwentyJourney key={v2LessonData.lesson_version_id} onMap={isPreviewMode?undefined:backToMissionMap} lesson={twentyView.lesson} preview={isPreviewMode}
              {...rewardActions("completeKenaliTwentyPractice",v2LessonData.lesson_version_id)}/>
          ) : packageData?.lesson?.id === "6b1809819764159d77cc0d40" ? (
            <p role="status">Pengembaraan Kenali 11 hingga 20 belum tersedia.</p>
          ) : showKp2027Sifar ? (
            <Kp2027SifarSepuluhPage mapTo={missionMapPath(subjectId,topicId)}/>
          ) : showKp2027Kenali ? (
            <Kp2027KenaliSembilanPage mapTo={missionMapPath(subjectId,topicId)}/>
          ) : isKenaliTenPackage ? (
            <KenaliTenJourney key={v2LessonData.lesson_version_id} onMap={isPreviewMode?undefined:backToMissionMap} lesson={v2LessonData} isPreview={isPreviewMode}
              {...rewardActions("completeKenaliTenPractice",v2LessonData.lesson_version_id)}/>
          ) : <LessonShellRenderer
            lessonShell={v2LessonData}
            preferPublishedContent={isPublishedKenaliSifar}
            studentName={studentName}
            enableVisualDiagnostics={isPreviewMode}
            onJourneyMap={backToMissionMap}
            studioRewardActions={studioRewardActions(v2LessonData)}
          onLessonComplete={async (result) => {
            if (isPublishedKenaliSifar && result?.activityType === "lesson_reinforcement") {
              if (isPreviewMode) return;
              const childToken = getChildSessionToken();
              if (!childToken) throw new Error("Masuk sebagai murid dengan PIN untuk menyimpan kemajuan.");
              const { data } = await base44.functions.invoke("completeKenaliSifarPractice", {
                child_session_token: childToken,
                lesson_version_id: v2LessonData.lesson_version_id,
                mode: "complete",
                answers: result.verifiedCoreAnswers,
              });
              if (data?.success !== true || data?.completed !== true) throw new Error(data?.error || "Kemajuan belum disimpan.");
              return data.reward ? {...data.reward,celebration:data.celebration} : undefined;
            }
            if (!isPreviewMode) {
              const studentId = await getActiveStudentId();
              if (studentId) {
                await processReward(studentId, {
                  activityType: "lesson_complete",
                  referenceId: `${topicId}_v2_${v2LessonData.lesson_id || v2LessonData.id || "kssr"}`,
                  referenceName: `Misi ${(v2LessonData.meta || v2LessonData.metadata)?.topic || "KSSR"}`,
                  subjectName: (v2LessonData.meta || v2LessonData.metadata)?.subject || "DSKP",
                  reason: "Misi Kembara v2.0 Selesai"
                }).catch(() => {});

                const lessonId = v2LessonData.lesson_id || topicId;
                if (lessonId) {
                  const existingProg = await base44.entities.LessonProgress.filter({
                    student_id: studentId,
                    lesson_id: lessonId,
                  }).catch(() => []);
                  const nowIso = new Date().toISOString();
                  if (existingProg && existingProg.length > 0) {
                    await base44.entities.LessonProgress.update(existingProg[0].id, {
                      completion_status: "completed",
                      score: result?.score ?? existingProg[0].score ?? 100,
                      completed_at: nowIso,
                    }).catch(() => {});
                  } else {
                    await base44.entities.LessonProgress.create({
                      student_id: studentId,
                      lesson_id: lessonId,
                      sp_code: packageData?.lesson?.sp_code || "",
                      completion_status: "completed",
                      score: result?.score ?? 100,
                      completed_at: nowIso,
                    }).catch(() => {});
                  }
                }
              }
            }
            const usesSukuStudio = v2LessonData?.blocks?.some(b => b.block_type === "STORY_HOOK" && b.content?.suku_journey?.format === "studio-suku-v1");
            if (!usesSukuStudio) {
              setShowCelebration(true);
              confetti({ particleCount: 300, spread: 120, origin: { y: 0.5 } });
            }
          }}
          onNavigateBack={() => navigate(`/study/${subjectId || ''}`)}
          onMistake={handleMistake}
        />}
          </NumberClosingRewardContext.Provider>
          </MissionNicknameContext.Provider>
        </div>
        <AITutorPanel
          context={tutorContext}
          mistakeType={currentMistakeType}
          isVisible={tutorVisible}
          onClose={() => setTutorVisible(false)}
        />
        <AnimatePresence>
          {showCelebration && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-[#10261F]/60 backdrop-blur-sm flex items-center justify-center p-4"
            >
              <motion.div
                initial={{ scale: 0.94, y: 16 }}
                animate={{ scale: 1, y: 0 }}
                className="bg-white border border-[#DEE3D8] rounded-2xl p-7 max-w-md w-full text-center space-y-5 shadow-xl"
              >
                <div className="w-16 h-16 rounded-2xl bg-[#EDF4F0] border border-[#D4E2DA] mx-auto flex items-center justify-center">
                  <Trophy className="w-8 h-8 text-[#133E30]" />
                </div>
                <div className="space-y-1.5">
                  <h2 className="text-2xl font-heading font-bold text-[#10261F]">
                    Tahniah, {studentName}!
                  </h2>
                  <p className="text-sm text-[#586D65]">
                    Semua nota dan aktiviti untuk pelajaran ini berjaya diselesaikan.
                  </p>
                </div>
                <div className="flex gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowCelebration(false)}
                    className="flex-1 h-11 rounded-xl border border-[#DEE3D8] bg-white hover:bg-[#EFF4F0] text-[#133E30] text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Semak Nota Semula
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate(`/study/${subjectId || ""}`)}
                    className="flex-1 h-11 rounded-xl bg-[#133E30] hover:bg-[#1A5240] text-white text-xs font-semibold transition-colors whitespace-nowrap"
                  >
                    Kembali ke Senarai Topik
                  </button>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${worldTheme.bgGradient} text-[#10261F] pb-10 px-3 sm:px-4 flex flex-col`}>
      
      {isPreviewMode && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-800 px-4 py-2.5 font-semibold text-xs flex items-center justify-center w-full">
          <span>MOD PRATONTON ADMIN: Pelajaran belum diterbitkan. Simpanan & XP dinyahaktifkan.</span>
        </div>
      )}

      {/* LESSON HUD */}
      <div className="max-w-3xl w-full mx-auto mt-5 bg-white border border-[#DEE3D8] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(16,38,31,0.04)] flex items-center justify-between relative z-10">
        <button
          onClick={() => navigate(`/study/${subjectId || ''}`)}
          className="bg-[#F7F8F4] hover:bg-[#EFF4F0] border border-[#DEE3D8] text-[#133E30] font-semibold px-3.5 py-2.5 rounded-xl flex items-center gap-2 transition-colors text-sm whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          <span className="hidden sm:inline">Keluar</span>
        </button>

        <div className="flex-1 flex justify-center">
          {renderStars()}
        </div>

        <div className="relative">
          <div className="bg-amber-50 border border-amber-200 px-3.5 py-2 rounded-xl text-amber-800 font-heading font-bold text-sm flex items-center gap-1.5 tabular-metric whitespace-nowrap">
            <Leaf className="w-4 h-4 text-[#133E30]" /> {progressState.xp_earned} XP
          </div>
          <AnimatePresence>
            {floatingXp && (
              <motion.div
                initial={{ opacity: 0, y: 0, scale: 0.7 }}
                animate={{ opacity: 1, y: -36, scale: 1.1 }}
                exit={{ opacity: 0, y: -50 }}
                className="absolute top-0 right-0 font-heading font-bold text-amber-600 text-lg z-50 pointer-events-none tabular-metric"
              >
                +50
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* GLOBAL AUDIO BUTTON */}
      <div className="max-w-3xl w-full mx-auto mt-4 flex justify-end">
        <button
          onClick={() => handleSpeech(currentBlock?.payload?.text || currentBlock?.title || "Sila selesaikan cabaran ini.")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-semibold text-sm border transition-colors whitespace-nowrap ${
            isSpeaking
              ? "bg-[#133E30] border-[#133E30] text-white"
              : "bg-white border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0]"
          }`}
        >
          <Volume2 className={`w-4 h-4 ${isSpeaking ? "animate-pulse" : ""}`} />
          {isSpeaking ? "Membaca..." : "Baca Teks"}
        </button>
      </div>

      {/* CARD CONTENT RENDERER */}
      <div className="max-w-3xl w-full mx-auto mt-4 flex-1 relative flex flex-col">
        <AnimatePresence mode="wait">
          {currentBlock ? (
            <motion.div
              key={currentBlock.id || currentBlockIndex}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.25, ease: "easeOut" }}
              className="bg-white text-[#10261F] rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,38,31,0.04)] border border-[#DEE3D8] flex-1 flex flex-col"
            >
              <div className="flex-1">
                <BlockRenderer
                  block={currentBlock}
                  studentName={studentName}
                  isSpeaking={isSpeaking}
                  onSpeak={handleSpeech}
                  isCompleted={isCurrentBlockCompleted}
                  onComplete={() => handleBlockComplete(currentBlock.id, currentBlock.block_type)}
                  onMistake={handleMistake}
                />
              </div>
            </motion.div>
          ) : (
            // EMPTY STATE: lesson loaded but no content blocks exist
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white border border-[#DEE3D8] rounded-2xl p-8 sm:p-10 text-center space-y-5 flex-1 flex flex-col items-center justify-center shadow-[0_1px_2px_rgba(16,38,31,0.04)]"
            >
              <div className="text-5xl">🚧</div>
              <h3 className="text-xl font-heading font-bold text-[#10261F]">
                Kandungan Pembelajaran Belum Tersedia
              </h3>
              <p className="text-sm text-[#586D65] max-w-sm">
                Pelajaran ini belum mempunyai blok kandungan yang boleh dipaparkan.
                Sila hubungi pentadbir untuk menerbitkan kandungan.
              </p>
              <div className="p-4 bg-[#F7F8F4] rounded-xl border border-[#DEE3D8] text-left w-full max-w-sm space-y-1">
                <p className="text-xs text-[#3C544B] font-semibold">
                  {packageData?.curriculum_context?.subject_name || "Subjek"} · {packageData?.curriculum_context?.form_level || "Tahun"} · {packageData?.lesson?.title || "Pelajaran"}
                </p>
                <p className="text-xs text-[#586D65]">
                  Blok kandungan dijumpai: {sortedBlocks.length}
                </p>
              </div>
              <button
                onClick={() => navigate(`/study/${subjectId || ''}`)}
                className="h-11 px-6 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
              >
                Kembali ke Peta Pembelajaran
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        <AITutorPanel 
          context={tutorContext}
          mistakeType={currentMistakeType}
          isVisible={tutorVisible}
          onClose={() => setTutorVisible(false)}
        />
      </div>

      {/* BOTTOM ACTION BAR */}
      <div className="max-w-3xl w-full mx-auto mt-6 flex justify-center">
        <button
          onClick={handleNextCard}
          disabled={!isCurrentBlockCompleted && currentBlock?.block_type !== 'TEXT_MARKDOWN'}
          className={`w-full max-w-sm h-12 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
            isCurrentBlockCompleted || currentBlock?.block_type === 'TEXT_MARKDOWN'
              ? "bg-[#133E30] hover:bg-[#1A5240] text-white"
              : "bg-[#EFF4F0] text-[#586D65] border border-[#DEE3D8] cursor-not-allowed"
          }`}
        >
          {currentBlockIndex < totalBlocks - 1 ? (
            <>Seterusnya</>
          ) : (
            <>Selesaikan Misi <Trophy className="w-4 h-4 text-[#FBBF24]" /></>
          )}
        </button>
      </div>

      {/* VICTORY CELEBRATION MODAL */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 z-50 bg-[#10261F]/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.94, y: 16 }}
              animate={{ scale: 1, y: 0 }}
              className="bg-white border border-[#DEE3D8] rounded-2xl p-8 max-w-md w-full text-center space-y-6 shadow-xl"
            >
              <div className="flex justify-center gap-2">
                <Star className="w-10 h-10 fill-amber-400 text-amber-500" />
                <Star className="w-12 h-12 fill-amber-400 text-amber-500" />
                <Star className="w-10 h-10 fill-amber-400 text-amber-500" />
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-heading font-bold text-[#10261F] leading-tight">
                  Tahniah, {studentName}!
                </h2>
                <p className="text-sm text-[#586D65] mt-2">
                  Misi diselesaikan dengan cemerlang.
                </p>
              </div>

              <div className="flex items-center justify-center gap-3 bg-[#EDF4F0] rounded-xl p-4 border border-[#D4E2DA]">
                <div className="flex items-center gap-2 text-[#133E30] font-heading font-bold text-xl tabular-metric">
                  <Leaf className="w-5 h-5 text-[#133E30]" /> +{progressState.xp_earned} XP
                </div>
              </div>

              <button
                onClick={() => navigate(`/study/${subjectId || ''}`)}
                className="w-full h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors whitespace-nowrap"
              >
                Kembali ke Peta Pembelajaran
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}