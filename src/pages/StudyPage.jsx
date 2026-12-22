import {isKedudukanSlot,KEDUDUKAN_VERSION} from "../../base44/shared/kp2027KedudukanRelease.mjs";
import {isSusunanSlot,SUSUNAN_VERSION} from "../../base44/shared/kp2027SusunanRelease.mjs";
import {PRODUCTION_BENTUK_PIN} from "../../base44/shared/bentukProductionPin.mjs";
import {PECAHAN_TOPIC} from "../../base44/shared/pecahanProgress.mjs";
import {ADD_SUB_TOPIC,addSubLiveCatalog} from "../../base44/shared/reviewedAddSubRelease.mjs";
import React, { useState, useEffect, useMemo, useRef } from "react";
import { base44 } from "@/api/base44Client";
import { useParams, useSearchParams, useLocation, Link } from "react-router-dom";
import { numberLiveCatalog } from "@/lib/numberLiveCatalog.mjs";
import { NUMBER_PRODUCTION_TOPIC, reviewedNumberMissionForLesson } from "../../base44/shared/reviewedNumberRelease.mjs";
import NumberAdventureTrail, { AdventureIslandPicker } from "@/components/student/NumberAdventureTrail";
import { adventureChapterKey,isFirstIsland,timeIslandCatalog,sukatanIslandCatalog,bentukIslandCatalog,bentukMapVisible,publishedProductionBentukOnMap,TIME_ISLAND_TOPIC } from "@/lib/adventureIslandMaps.mjs";
import {STUDIO_SUKATAN_TOPIC} from "../../base44/shared/studioVerifiedContracts.mjs";
import { matchingMissionMapChapter, missionMapPath } from "@/lib/missionMapNavigation.mjs";
import { getStudentEducationLevel } from "@/lib/childUtils";
import { schoolGrade, mathTopicForGrade, openedStudentSubject, studentSubjectCatalog } from "@/lib/studentSubjectCatalog.mjs";
import { useStudentData } from "@/hooks/useStudentData";
import { canOpenKp2027Kenali } from "@/lib/kp2027KenaliRoute.mjs";
import { getChildSessionToken } from "@/lib/childSessionToken";
import { kenaliSifarPublishedVersion, readKenaliSifarCatalogStatus } from "@/lib/kenaliSifarCatalogStatus.mjs";
import { tulisTwentyPublishedVersion, readTulisTwentyCatalogStatus } from "@/lib/tulisTwentyCatalogStatus.mjs";
import { kenaliTwentyPublishedVersion, readKenaliTwentyCatalogStatus } from "@/lib/kenaliTwentyCatalogStatus.mjs";
import { kenaliTenPublishedVersion, readKenaliTenCatalogStatus } from "@/lib/kenaliTenCatalogStatus.mjs";
import {
  ArrowLeft, Compass, Play, BookOpen, ArrowRight, Sparkles, CheckCircle2
} from "lucide-react";
import { motion } from "framer-motion";
import subjectMathArt from "@/assets/images/subject_matematik_art_1796042293773.jpg";
import subjectScienceArt from "@/assets/images/subject_sains_art_1796042294003.jpg";
import subjectLanguageArt from "@/assets/images/subject_bahasa_art_1796042295022.jpg";
import bannerQuestArt from "@/assets/images/banner_student_quest_1796042292451.jpg";

const SubjectLink = motion.create(Link);

const SUBJECT_WORLDS_CONFIG = {
  science: {
    worldName: "Makmal Rimba",
    mascot: "Bimo Orangutan",
    image: subjectScienceArt,
    fallbackGradient: "from-[#133E30] to-[#1D5C47]",
  },
  math: {
    worldName: "Pulau Nombor",
    mascot: "Suku Penyu",
    image: subjectMathArt,
    fallbackGradient: "from-[#18393D] to-[#23545B]",
  },
  bm: {
    worldName: "Desa Cerita",
    mascot: "Lila Enggang",
    image: subjectLanguageArt,
    fallbackGradient: "from-[#4A3720] to-[#6E4F27]",
  },
  english: {
    worldName: "Teluk Kembara",
    mascot: "Ollie Memerang",
    image: subjectLanguageArt,
    fallbackGradient: "from-[#173B42] to-[#215963]",
  },
  history: {
    worldName: "Lembah Masa",
    mascot: "Gajah Nusantara",
    image: bannerQuestArt,
    fallbackGradient: "from-[#3F3325] to-[#5E4A35]",
  },
  art: {
    worldName: "Taman Warna",
    mascot: "Lumi Rama-Rama",
    image: bannerQuestArt,
    fallbackGradient: "from-[#3D2835] to-[#5C3A4E]",
  },
  ict: {
    worldName: "Kota Teknologi",
    mascot: "Byte Robot",
    image: subjectMathArt,
    fallbackGradient: "from-[#1F2D42] to-[#2D4363]",
  },
  default: {
    worldName: "Akademi Ilmu",
    mascot: "Otan",
    image: bannerQuestArt,
    fallbackGradient: "from-[#133E30] to-[#1D5C47]",
  },
};

export default function StudyPage() {
  const { subjectId } = useParams();
  const [searchParams] = useSearchParams();

  const querySubject = searchParams.get("subject");
  const { hash } = useLocation();
  const returnChapter = searchParams.get("bab") || (hash.startsWith("#bab-") ? hash.slice(5) : null);
  const returnMarker = useRef(null);
  const focusedChapter = useRef(null);

  const [subjects, setSubjects] = useState([]);
  const [topics, setTopics] = useState([]);
  const [publishedLessons, setPublishedLessons] = useState([]);
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(true);
  const [failedImages, setFailedImages] = useState({});
  const { studentId, studentUser: hookStudentUser, data: studentData, loading: hookLoading } = useStudentData();
  const [zeroProgress, setZeroProgress] = useState(null);

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const subs = await base44.entities.Subject.list().catch(() => []);
        const mathSubjects = subs.filter(sub => /^(matematik|math|mathematics)$/i.test(sub.name?.trim()));
        const [topicGroups, lessons, definedLevels, pinnedBentuk] = await Promise.all([
          Promise.all(mathSubjects.map(sub => base44.entities.Topic.filter({ subject_id: sub.id }).catch(() => []))),
          base44.entities.Lesson.filter({ content_status: "published" }).catch(() => []),
          subs.some(sub=>sub.level_id) ? base44.entities.Level.list().catch(() => []) : [],
          mathSubjects.some(s=>s.id===PRODUCTION_BENTUK_PIN.subject)
            ?base44.entities.Lesson.filter({id:PRODUCTION_BENTUK_PIN.lesson,topic_id:PRODUCTION_BENTUK_PIN.topic,
              content_status:"published",published_version_id:PRODUCTION_BENTUK_PIN.version},undefined,2).catch(()=>[])
            :[] ,
        ]);
        if (!active) return;
        setSubjects(subs);
        setTopics(topicGroups.flat());
        const exact=Array.isArray(pinnedBentuk)&&pinnedBentuk.length===1&&pinnedBentuk[0]?.id===PRODUCTION_BENTUK_PIN.lesson?pinnedBentuk[0]:null;
        setPublishedLessons(exact?[...lessons.filter(x=>x.id!==exact.id),exact]:lessons);
        setLevels(definedLevels);
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => { active = false; };
  }, []);

  const user = hookStudentUser;
  const studentLevel = getStudentEducationLevel(user);
  const hasStudentLevel = Boolean(studentLevel);
  const catalog = useMemo(() => studentSubjectCatalog({
    subjects, level: studentLevel, levels, topics, lessons: publishedLessons,
  }), [subjects, studentLevel, levels, topics, publishedLessons]);
  const selectedSubject = openedStudentSubject(catalog, subjectId || querySubject);
  const filteredTopics = useMemo(() => {
    const order=topic=>topic.id===NUMBER_PRODUCTION_TOPIC?0:topic.id===ADD_SUB_TOPIC?1:2;
    return selectedSubject?topics.filter(topic=>topic.id!==PECAHAN_TOPIC&&topic.subject_id===selectedSubject.id&&mathTopicForGrade(topic,studentLevel))
      .sort((a,b)=>order(a)-order(b)):[];
  }, [topics, selectedSubject, studentLevel]);

  const publishedLessonsByTopic = useMemo(() => {
    const map = {};
    (publishedLessons || []).forEach((les) => {
      if (!les?.topic_id) return;
      if (les.content_status !== "published" && !les.published_version_id) return;
      if (!map[les.topic_id]) map[les.topic_id] = [];
      map[les.topic_id].push(les);
    });
    Object.keys(map).forEach((tid) => {
      if(tid===ADD_SUB_TOPIC){map[tid]=addSubLiveCatalog(map[tid]);return;}
      if (tid === NUMBER_PRODUCTION_TOPIC && map[tid].some(les => les.topic_name !== "Nombor hingga 100")) {
        map[tid] = numberLiveCatalog(map[tid]);
        return;
      }
      map[tid].sort((a, b) =>
        String(a.sp_code || a.topic_name || "").localeCompare(
          String(b.sp_code || b.topic_name || ""),
          undefined,
          { numeric: true }
        )
      );
    });
    return map;
  }, [publishedLessons]);

  const childToken = studentId && !hookLoading ? getChildSessionToken() : null;
  const zeroVersion = useMemo(() => filteredTopics
    .flatMap(topic => publishedLessonsByTopic[topic.id] || [])
    .map(kenaliSifarPublishedVersion).find(Boolean) || null,
    [filteredTopics, publishedLessonsByTopic]);
  const progressKey = childToken && zeroVersion ? studentId + ":" + zeroVersion : null;
  const zeroStatus = progressKey && zeroProgress?.key === progressKey ? zeroProgress.status :
    progressKey ? "loading" : null;

  useEffect(() => {
    if (!progressKey) return;
    let current = true;
    void readKenaliSifarCatalogStatus((name, body) => base44.functions.invoke(name, body), childToken, zeroVersion)
      .then(status => { if (current) setZeroProgress({ key: progressKey, status }); });
    return () => { current = false; };
  }, [childToken, zeroVersion, progressKey]);

  const [tenProgress,setTenProgress] = useState(null);
  const tenVersion = useMemo(() => filteredTopics
    .flatMap(topic => publishedLessonsByTopic[topic.id] || [])
    .map(kenaliTenPublishedVersion).find(Boolean) || null,
    [filteredTopics, publishedLessonsByTopic]);
  const tenKey = childToken && tenVersion ? studentId + ":" + tenVersion : null;
  const tenStatus = tenKey && tenProgress?.key === tenKey ? tenProgress.status : tenKey ? "loading" : null;
  useEffect(() => {
    if (!tenKey) return;
    let current = true;
    void readKenaliTenCatalogStatus((name, body) => base44.functions.invoke(name, body), childToken, tenVersion)
      .then(status => { if (current) setTenProgress({ key: tenKey, status }); });
    return () => { current = false; };
  }, [childToken, tenVersion, tenKey]);

  const [twentyProgress,setTwentyProgress] = useState(null);
  const twentyVersion = useMemo(() => filteredTopics.flatMap(topic => publishedLessonsByTopic[topic.id] || []).map(kenaliTwentyPublishedVersion).find(Boolean)||null,[filteredTopics,publishedLessonsByTopic]);
  const twentyKey = childToken && twentyVersion ? studentId + ":" + twentyVersion : null;
  const twentyStatus = twentyKey && twentyProgress?.key === twentyKey ? twentyProgress.status : twentyKey ? "loading" : null;
  useEffect(() => {
    if (!twentyKey) return;
    let current = true;
    void readKenaliTwentyCatalogStatus((name, body) => base44.functions.invoke(name, body),childToken,twentyVersion)
      .then(status => { if(current) setTwentyProgress({key:twentyKey,status}); });
    return () => { current=false; };
  },[childToken,twentyVersion,twentyKey]);

  const [tulisProgress,setTulisProgress] = useState(null);
  const tulisVersion = useMemo(() => filteredTopics.flatMap(topic => publishedLessonsByTopic[topic.id] || []).map(tulisTwentyPublishedVersion).find(Boolean)||null,[filteredTopics,publishedLessonsByTopic]);
  const tulisKey = childToken && tulisVersion ? studentId + ":" + tulisVersion : null;
  const tulisStatus = tulisKey && tulisProgress?.key === tulisKey ? tulisProgress.status : tulisKey ? "loading" : null;
  useEffect(() => {
    if (!tulisKey) return;
    let current = true;
    void readTulisTwentyCatalogStatus((name, body) => base44.functions.invoke(name, body),childToken,tulisVersion)
      .then(status => { if(current) setTulisProgress({key:tulisKey,status}); });
    return () => { current=false; };
  },[childToken,tulisVersion,tulisKey]);

  const comparisonVersion = publishedLessonsByTopic["6a67751abb108f8219842e83"]?.find(
    l=>l.id==="6b1a093fb3ec8e29c8a217a2")?.published_version_id;
  const comparisonKey=childToken&&comparisonVersion?studentId+":"+comparisonVersion:null;
  const [comparisonProgress,setComparisonProgress]=useState(null);
  useEffect(()=>{
    if(!comparisonKey)return;
    let active=true;
    base44.functions.invoke("completeBanyakSedikitPractice",{
      child_session_token:childToken,lesson_version_id:comparisonVersion,mode:"read"
    }).then(({data})=>{
      if(active&&data?.success===true)setComparisonProgress({key:comparisonKey,status:data.completed?"completed":"new"});
    }).catch(()=>{if(active)setComparisonProgress({key:comparisonKey,status:"unknown"});});
    return()=>{active=false;};
  },[comparisonKey,childToken,comparisonVersion]);

  const reviewedCatalogVersions=useMemo(()=> (publishedLessonsByTopic[NUMBER_PRODUCTION_TOPIC]||[])
    .filter(l=>{const mission=reviewedNumberMissionForLesson(l);return isKedudukanSlot(l.id,l.topic_id,l.published_version_id)||isSusunanSlot(l.id,l.topic_id,l.published_version_id)||Boolean(mission&&mission!=="compare");})
    .map(l=>l.published_version_id).filter(Boolean),[publishedLessonsByTopic]);
  const [reviewedCatalogStatus,setReviewedCatalogStatus]=useState({});
  useEffect(()=>{
    if(!childToken||!reviewedCatalogVersions.length)return;
    let active=true;
    const load=async()=>{
     const next={};
     for(let i=0;i<reviewedCatalogVersions.length&&active;i+=3){
       const group=reviewedCatalogVersions.slice(i,i+3);
       await Promise.all(group.map(version=>base44.functions.invoke(version===KEDUDUKAN_VERSION?"completeKedudukanPractice":version===SUSUNAN_VERSION?"completeSusunanPractice":"completeReviewedNumberPractice",{
        child_session_token:childToken,lesson_version_id:version,mode:"read"
       }).then(({data})=>{if(data?.success)next[version]=data.completed?"completed":"new"}).catch(()=>{})));
     }
     if(active)setReviewedCatalogStatus({studentId,next});
    };
    void load();return()=>{active=false;};
  },[childToken,studentId,reviewedCatalogVersions]);

  const addSubVersions=useMemo(()=>(publishedLessonsByTopic[ADD_SUB_TOPIC]||[]).map(l=>l.published_version_id),[publishedLessonsByTopic]);
  const [addSubStatus,setAddSubStatus]=useState({});
  useEffect(()=>{
    if(!childToken||!addSubVersions.length)return;
    let active=true;
    const go=async()=>{
      for(const wait of [0,280]){
        if(wait)await new Promise(resolve=>setTimeout(resolve,wait));
        if(!active)return;
        try{
          const {data}=await base44.functions.invoke("completeReviewedAddSubPractice",{mode:"catalog",child_session_token:childToken});
          if(data?.success&&data.statuses){
            if(active)setAddSubStatus({studentId,values:data.statuses,token:childToken});
            return;
          }
        }catch{/* retry a transient catalog read */}
      }
      if(active)setAddSubStatus({studentId,values:{},token:childToken});
    };
    void go();return ()=>{active=false;};
  },[childToken,studentId,addSubVersions]);
  const timeVersions=useMemo(()=>timeIslandCatalog(publishedLessonsByTopic[TIME_ISLAND_TOPIC]).filter(({stop})=>stop<=3)
    .map(({lesson,stop})=>[lesson.published_version_id,stop===1?"completeKenaliWaktuPractice":stop===2?"completeKenaliJamPractice":"completeSebutWaktuPractice"]),[publishedLessonsByTopic]);
  const [timeStatus,setTimeStatus]=useState(null);
  useEffect(()=>{
    if(!childToken||!timeVersions.length)return;
    let active=true;
    void Promise.all(timeVersions.map(async ([version,endpoint])=>{
      try {
        const {data}=await base44.functions.invoke(endpoint,{mode:"read",child_session_token:childToken,lesson_version_id:version});
        return [version,data?.success?data.lesson_status:"unknown"];
      } catch { return [version,"unknown"]; }
    })).then(rows=>{if(active)setTimeStatus({studentId,token:childToken,values:Object.fromEntries(rows)});});
    return ()=>{active=false;};
  },[childToken,studentId,timeVersions]);
  const sukatanVersions=useMemo(()=>sukatanIslandCatalog(publishedLessonsByTopic[STUDIO_SUKATAN_TOPIC]),[publishedLessonsByTopic]);
  const [sukatanStatus,setSukatanStatus]=useState(null);
  useEffect(()=>{
    if(!childToken||!sukatanVersions.length)return;
    let active=true;
    async function read(){
      const rows=[];
      for(const {lesson,mission} of sukatanVersions){
        if(!active)return;
        try{
          const {data}=await base44.functions.invoke("completeVerifiedStudioPractice",{mode:"read",child_session_token:childToken,
            lesson_id:lesson.id,lesson_version_id:lesson.published_version_id,mission_key:mission});
          rows.push([lesson.published_version_id,data?.success?data.lesson_status:"unknown"]);
        }catch{rows.push([lesson.published_version_id,"unknown"]);}
      }
      if(active)setSukatanStatus({studentId,token:childToken,values:Object.fromEntries(rows)});
    }
    void read();
    return()=>{active=false;};
  },[childToken,sukatanVersions,studentId]);
  const bentukPublished=useMemo(()=>(topics||[]).filter(t=>t?.name==="Bentuk"&&t?.subject_id===selectedSubject?.id)
    .flatMap(t=>bentukIslandCatalog(publishedLessonsByTopic[t.id],t.id)),[topics,selectedSubject?.id,publishedLessonsByTopic]);
  const [bentukStatus,setBentukStatus]=useState(null);
  useEffect(()=>{
    if(!childToken||bentukPublished.length!==1)return;
    let active=true;
    const {lesson}=bentukPublished[0];
    void base44.functions.invoke("bentuk3dRelease",{mode:"read",child_session_token:childToken,topic_id:lesson.topic_id,
      lesson_id:lesson.id,lesson_version_id:lesson.published_version_id})
      .then(({data})=>{if(active)setBentukStatus({studentId,token:childToken,version:lesson.published_version_id,value:data?.success?data.lesson_status:"unknown",prepared:data?.success===true&&data.prepared===true,qaPreview:data?.success===true&&data.qa_preview===true});})
      .catch(()=>{if(active)setBentukStatus({studentId,token:childToken,version:lesson.published_version_id,value:"unknown"});});
    return ()=>{active=false;};
  },[bentukPublished,childToken,studentId]);
  const statusForLesson = (lesson) => {
    if(lesson&&bentukPublished[0]?.lesson.id===lesson.id){
      if(!childToken)return "unknown";
      if(bentukStatus?.studentId!==studentId||bentukStatus?.token!==childToken||bentukStatus?.version!==lesson.published_version_id)return "loading";
      return bentukStatus.value;
    }
    if(lesson?.topic_id===STUDIO_SUKATAN_TOPIC){
      if(!childToken)return "unknown";
      if(sukatanStatus?.studentId!==studentId||sukatanStatus?.token!==childToken)return "loading";
      return sukatanStatus.values[lesson.published_version_id]||"unknown";
    }
    if(lesson?.topic_id===TIME_ISLAND_TOPIC){
      if(!childToken)return "unknown";
      if(timeStatus?.studentId!==studentId||timeStatus?.token!==childToken)return "loading";
      return timeStatus.values[lesson.published_version_id]||"unknown";
    }
    if (!lesson) return null;
    if(lesson.topic_id===ADD_SUB_TOPIC){
      if(!childToken)return "unknown";
      if(addSubStatus.studentId!==studentId||addSubStatus.token!==childToken)return "loading";
      return addSubStatus.values?.[lesson.published_version_id]||"unknown";
    }
    return kenaliSifarPublishedVersion(lesson) ? zeroStatus : kenaliTenPublishedVersion(lesson) ? tenStatus : kenaliTwentyPublishedVersion(lesson) ? twentyStatus : tulisTwentyPublishedVersion(lesson) ? tulisStatus :
      lesson.id==="6b1a093fb3ec8e29c8a217a2"&&comparisonProgress?.key===comparisonKey ? comparisonProgress?.status : reviewedCatalogStatus.studentId===studentId?reviewedCatalogStatus.next?.[lesson.published_version_id]:null;
  };

  const adventureAction = (lesson, fallback) => {
    const status = statusForLesson(lesson);
    if (status === "completed") {
      return <span className="flex shrink-0 flex-col items-end gap-1">
        <span className="inline-flex items-center gap-1 rounded-full bg-[#E0F2E5] px-2 py-1 text-xs font-bold text-[#12472E]">
          <CheckCircle2 aria-hidden="true" className="size-3.5" /> Selesai
        </span>
        <span className="text-xs font-semibold text-[#133E30]">{lesson.topic_id===ADD_SUB_TOPIC?"Ulang Kaji":"Buka semula"}</span>
      </span>;
    }
    const label = status === "in_progress" ? "Sambung Pengembaraan" : status === "loading" || status === "unknown" ? "Buka Pengembaraan" : fallback;
    return <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg bg-[#133E30] px-3 py-1.5 text-xs font-semibold text-white transition-colors group-hover:bg-[#1B5441]">
      <Play aria-hidden="true" className="size-3 fill-current" />
      <span>{label}</span>
    </span>;
  };

  const studentFirstName =
    user?.nickname || (user?.full_name ? user.full_name.split(" ")[0] : "Penjelajah");
  const studentLevelDisplay = studentLevel || "Tahap Belum Ditetapkan";

  const getWorldConfig = (subObj) => {
    if (!subObj) return SUBJECT_WORLDS_CONFIG.default;
    const key = (subObj.name || subObj.id || "").toLowerCase();
    const THEME_ALIASES = {
      science: ["science", "sains"],
      math: ["math", "matematik"],
      bm: ["bahasa melayu", "bahasa"],
      english: ["english", "inggeris"],
      history: ["history", "sejarah"],
      art: ["seni", "art", "lukisan"],
      ict: ["ict", "tmk", "rbt", "teknologi", "rekabentuk"],
    };
    for (const [wKey, aliases] of Object.entries(THEME_ALIASES)) {
      if (aliases.some((alias) => key.includes(alias))) return SUBJECT_WORLDS_CONFIG[wKey];
    }
    return SUBJECT_WORLDS_CONFIG.default;
  };

  const mapChapter = matchingMissionMapChapter(filteredTopics,returnChapter);
  useEffect(() => {
    if (!mapChapter) { focusedChapter.current=null; return; }
    const marker=returnMarker.current;
    if (!loading && marker && focusedChapter.current!==mapChapter) {
      focusedChapter.current=mapChapter;
      marker.focus({preventScroll:true});
      marker.scrollIntoView({block:"start"});
    }
  },[loading,hookLoading,mapChapter]);

  if (loading || hookLoading) {
    return (
      <div className="space-y-6 py-2">
        <div className="h-32 rounded-2xl bg-[#EAEFE7] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-72 rounded-2xl bg-white border border-[#DEE3D8] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  // =====================================================================
  // VIEW 1: SUBJECT WORLDS CATALOGUE
  // =====================================================================
  if (!selectedSubject) {
    return (
      <div className="space-y-7 pb-8">
        {/* Editorial Intro Banner */}
        <section className="bg-white rounded-2xl border border-[#DEE3D8] p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[#133E30]">
              <Compass className="w-3.5 h-3.5 text-[#D97706]" />
              <span>Peta Subjek · {studentLevelDisplay}</span>
            </div>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-[#10261F]">
              Pilih dunia subjek untuk diteroka, {studentFirstName}.
            </h1>
            <p className="text-sm text-[#586D65] leading-relaxed">
              Setiap subjek disusun mengikut bab dan Standard Pembelajaran KSSR/KSSM bagi tahap{" "}
              <span className="font-semibold text-[#10261F]">{studentLevelDisplay}</span>.
            </p>
          </div>
          {!hasStudentLevel && (
            <Link
              to="/profile"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#133E30] hover:bg-[#1B5441] text-white font-semibold text-xs whitespace-nowrap shrink-0 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#FBBF24]" />
              Tetapkan Tahap Tahun
            </Link>
          )}
        </section>

        {/* Subject Cards Grid */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-heading text-lg font-bold text-[#10261F]">
              Subjek untuk {studentLevelDisplay}
            </h2>
            <span className="text-xs font-medium text-[#60756D] tabular-metric">
              {catalog.length} subjek
            </span>
          </div>

          {catalog.length === 0 ? (
            <div className="bg-white rounded-2xl border border-[#DEE3D8] p-12 text-center space-y-2">
              <BookOpen className="w-8 h-8 text-[#7C9189] mx-auto" />
              <p className="font-heading font-bold text-[#10261F]">Tiada subjek ditemui</p>
              <p className="text-sm text-[#60756D]">
                Subjek kurikulum akan dipaparkan di sini setelah disediakan oleh pentadbir.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {catalog.map((sub, i) => {
                const config = getWorldConfig(sub);
                const isBroken = Boolean(failedImages[sub.id]);

                const Card = sub.ready ? SubjectLink : motion.article;
                return (
                  <Card
                    key={sub.id}
                    {...(sub.ready ? { to: `/study/${sub.id}` } : {})}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.04, duration: 0.25 }}
                    className={`group text-left bg-white rounded-2xl border overflow-hidden transition-all duration-200 flex flex-col ${sub.ready ? "border-[#327553] hover:shadow-md focus-visible:ring-2 focus-visible:ring-[#133E30]" : "border-[#DEE3D8]"}`}
                  >
                    {/* Editorial Artwork Frame */}
                    <div className={`relative aspect-[4/3] w-full overflow-hidden bg-gradient-to-br ${config.fallbackGradient}`}>
                      {!isBroken && (
                        <img
                          src={config.image}
                          alt={`Ilustrasi subjek ${sub.name}`}
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [sub.id]: true }))
                          }
                          className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0D211A]/60 via-transparent to-transparent" />
                      <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white">
                        <span className="text-xs font-semibold tracking-wide text-[#F7F8F4]">
                          {config.worldName}
                        </span>
                        {sub.ready && <span className="rounded-full bg-[#E0F2E5] px-2.5 py-1 text-xs font-bold text-[#12472E]">Sedia Dimulakan</span>}
                      </div>
                    </div>

                    {/* Crisp Card Body */}
                    <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <h3 className="font-heading text-lg font-bold text-[#10261F] group-hover:text-[#133E30] transition-colors">
                          {sub.name}
                        </h3>
                        <p className="text-xs text-[#60756D] mt-1">
                          Pembimbing: {config.mascot}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#EDF1EA] flex items-center justify-between text-xs font-semibold text-[#133E30]">
                        {sub.ready ? <>
                          <span>Lihat Senarai Bab</span>
                          <ArrowRight aria-hidden="true" className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </> : <span className="rounded-full bg-[#F5EBD5] px-3 py-1.5 font-bold text-[#5F460F]">Akan Datang</span>}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </section>
      </div>
    );
  }

  // =====================================================================
  // VIEW 2: CHAPTER ROADMAP FOR STUDENT'S YEAR LEVEL
  // =====================================================================
  const worldConfig = getWorldConfig(selectedSubject);
  const bentukTopics=filteredTopics.filter(({name})=>name==="Bentuk");
  const bentukTopicId=bentukTopics.length===1?bentukTopics[0].id:null;
  const bentukMapCatalog=bentukIslandCatalog(publishedLessonsByTopic[bentukTopicId],bentukTopicId);
  const exactBentuk=bentukMapCatalog[0]?.lesson;
  // A published island stays discoverable; only the signed server read opens the actual lesson.
  const productionBentukPublished=publishedProductionBentukOnMap(selectedSubject?.id,bentukTopicId,exactBentuk,PRODUCTION_BENTUK_PIN);
  const bentukAvailable=bentukMapCatalog.length===1&&
    (bentukMapVisible(selectedSubject?.id,studentId)||productionBentukPublished);
  const chapterFor=id=>bentukAvailable&&id===bentukTopicId?"bentuk":adventureChapterKey(id);
  const adventureChapters = filteredTopics.filter(({ id }) =>
    id===bentukTopicId ? bentukAvailable :
    id===STUDIO_SUKATAN_TOPIC ? sukatanVersions.length>0 : id===TIME_ISLAND_TOPIC ? timeIslandCatalog(publishedLessonsByTopic[id]).length>0 :
    isFirstIsland(id) && (publishedLessonsByTopic[id]?.length ?? 0) > 0
  );
  const grade = schoolGrade(studentLevel);
  const showPecahanChapter = selectedSubject.key === "math" && grade?.stage === "primary" && grade.number === 1;
  const wangTopicId = "6a67751abb108f8219842e85";
  const wangVersions = (publishedLessonsByTopic[wangTopicId] || []).filter(x=>x.source_textbook_version==="wang-tahun1-leda-1"&&x.published_version_id);
  const showWangChapter = showPecahanChapter && wangVersions.length === 5;
  const heroBroken = Boolean(failedImages[selectedSubject.id]);
  // The main Year 1 map only lists islands. A valid chapter URL opens its own map.
  if (showPecahanChapter) {
    const islandTopic=adventureChapters.find(({id})=>id===mapChapter);
    if (islandTopic) return <section ref={returnMarker} tabIndex={-1} data-map-chapter="current"
      className="pb-8 scroll-mt-20 rounded-xl focus-visible:outline focus-visible:outline-emerald-700">
      <NumberAdventureTrail chapter={chapterFor(islandTopic.id)}
        showKp2027Kenali={isFirstIsland(islandTopic.id) && canOpenKp2027Kenali(studentId,studentData)}
        lessons={publishedLessonsByTopic[islandTopic.id]} subjectId={selectedSubject.id}
        topicId={islandTopic.id} statusForLesson={statusForLesson} />
    </section>;

    const links={fraction:"/study/pecahan"};
    for (const {id} of adventureChapters) links[chapterFor(id)]=missionMapPath(selectedSubject.id,id);
    if (showWangChapter) links.money="/study/wang";
    // Keep any separately published topic reachable without repeating the main chapter maps.
    const extra=filteredTopics.filter(({id,name})=>name!=="Bentuk"&&!isFirstIsland(id)&&!(id===TIME_ISLAND_TOPIC&&links.time)&&!(id===STUDIO_SUKATAN_TOPIC&&links.sukatan)&&id!==wangTopicId&&(publishedLessonsByTopic[id]?.length??0)>0);
    return <div className="max-w-5xl mx-auto space-y-3 pb-8">
      <Link to="/study" className="inline-flex min-h-11 items-center gap-2 font-bold text-[#245541]">
        <ArrowLeft size={18} aria-hidden="true"/> Peta Dunia
      </Link>
      <AdventureIslandPicker links={links}/>
      {extra.length>0&&<details open={extra.some(({id})=>id===mapChapter)||undefined} className="rounded-xl border border-[#CFE0CC] bg-white px-3">
        <summary className="cursor-pointer py-3 font-bold text-[#245541]">Bab lain</summary>
        {extra.map(({id,name})=><div key={id} ref={id===mapChapter?returnMarker:undefined} tabIndex={id===mapChapter?-1:undefined} className="pb-3">
          <h2 className="font-bold">{name}</h2>
          {publishedLessonsByTopic[id].map(lesson=><Link className="flex min-h-11 items-center text-[#245541] underline" key={lesson.id} to={`/study/${selectedSubject.id}/${id}?lessonId=${encodeURIComponent(lesson.id)}`}>{lesson.topic_name||lesson.title||name}</Link>)}
        </div>)}
      </details>}
    </div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-8">
      {/* Back Button + Subject Header */}
      <div className="relative rounded-2xl overflow-hidden border border-[#204C3C] bg-[#102E24] text-white">
        {!heroBroken && (
          <img
            src={worldConfig.image}
            alt={selectedSubject.name}
            onError={() =>
              setFailedImages((prev) => ({ ...prev, [selectedSubject.id]: true }))
            }
            className="absolute inset-0 w-full h-full object-cover opacity-40"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#0C241C] via-[#0C241C]/88 to-[#0C241C]/45" />

        <div className="relative z-10 flex flex-col gap-4 p-4 sm:p-7">
          <Link
            to="/study"
            className="inline-flex items-center gap-2 text-xs font-semibold text-[#D6E6DE] hover:text-white transition-colors self-start"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Peta Dunia</span>
          </Link>

          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#FBBF24]">
                {worldConfig.worldName} · {studentLevelDisplay}
              </p>
              <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight mt-1">
                {selectedSubject.name}
              </h1>
              <p className="text-sm text-[#D6E6DE] mt-1.5 max-w-xl">
                {filteredTopics.length ? "Pilih satu bab untuk mula meneroka." : "Lihat tempat yang boleh kamu terokai nanti."}
              </p>
            </div>

          </div>
        </div>
      </div>

      {/* Topic Chapter Roadmap */}
      {filteredTopics.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#DEE3D8] p-10 text-center max-w-lg mx-auto space-y-3">
          <BookOpen className="w-9 h-9 text-[#7A9087] mx-auto" />
          {hasStudentLevel ? (
            <>
              <h3 className="font-heading font-bold text-[#10261F] text-lg">
                Jejak Ini Belum Dibuka
              </h3>
              <p className="text-sm text-[#60756D]">
                Belum ada bab untuk {studentLevelDisplay} dalam dunia ini.
              </p>
            </>
          ) : (
            <>
              <h3 className="font-heading font-bold text-[#10261F] text-lg">
                Pilih Tahun atau Tingkatan
              </h3>
              <p className="text-sm text-[#60756D]">
                Minta ibu bapa bantu pilih tahun atau tingkatan kamu supaya kami boleh tunjukkan bab yang sesuai.
              </p>
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 bg-[#133E30] hover:bg-[#1B5441] text-white font-semibold text-xs rounded-xl transition-colors"
              >
                <span>Tetapkan Tahap Sekarang</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-[#DEE3D8] divide-y divide-[#EDF1EA] overflow-hidden">
          {filteredTopics.filter(topic=>!showWangChapter||topic.id!==wangTopicId).map((topic, i) => {
            const topicLessons = publishedLessonsByTopic[topic.id] || [];
            const singleLesson = topicLessons.length === 1 ? topicLessons[0] : null;
            const hasMultipleSubtopics = topicLessons.length > 1;

            if (hasMultipleSubtopics) {
              return (
                <motion.div
                  key={topic.id}
                  ref={topic.id===mapChapter ? returnMarker : undefined}
                  tabIndex={topic.id===mapChapter ? -1 : undefined}
                  data-map-chapter={topic.id===mapChapter ? "current" : undefined}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="scroll-mt-24 p-4 sm:p-5 space-y-3 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#EDF4F0] text-[#133E30] font-mono text-sm font-bold flex items-center justify-center shrink-0 tabular-metric">
                        {String(i + 1).padStart(2, "0")}
                      </div>
                      <div className="min-w-0">
                        <h3 className="font-heading font-bold text-sm sm:text-base text-[#10261F] truncate">
                          {topic.name}
                        </h3>
                        <p className="text-xs text-[#647971] mt-0.5">
                          {topic.form_level || studentLevelDisplay} · {selectedSubject.name} ·{" "}
                          <span className="font-semibold text-[#133E30]">
                            {topicLessons.length} hentian tersedia
                          </span>
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="pl-0 sm:pl-14 space-y-2">
                    {topicLessons.map((les, idx) => {
                      const rawTitle = String(les.topic_name || les.title || `Subtopik ${idx + 1}`);
                      const cleanTitle = rawTitle.startsWith(`${topic.name} — `)
                        ? rawTitle.slice(topic.name.length + 3)
                        : rawTitle;
                      return (
                        <Link
                          key={les.id}
                          to={`/study/${selectedSubject.id}/${topic.id}?lessonId=${les.id}${topic.id===ADD_SUB_TOPIC&&statusForLesson(les)==="completed"?"&ulang=1":""}`}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#F7F9F5] hover:bg-[#EDF4F0] border border-[#E2E9DE] transition-colors group"
                        >
                          <div className="min-w-0">
                            <p className="text-xs sm:text-sm font-semibold text-[#10261F] group-hover:text-[#133E30] truncate">
                              {cleanTitle}
                            </p>
                          </div>
                          {adventureAction(les, "Mulakan Pengembaraan")}
                        </Link>
                      );
                    })}
                  </div>
                </motion.div>
              );
            }

            const targetUrl = singleLesson
              ? `/study/${selectedSubject.id}/${topic.id}?lessonId=${singleLesson.id}`
              : `/study/${selectedSubject.id}/${topic.id}`;

            return (
              <motion.div
                key={topic.id}
                className="scroll-mt-24 focus-visible:outline focus-visible:outline-2 focus-visible:outline-emerald-700"
                ref={topic.id===mapChapter ? returnMarker : undefined}
                tabIndex={topic.id===mapChapter ? -1 : undefined}
                data-map-chapter={topic.id===mapChapter ? "current" : undefined}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.03 }}
              >
                <Link
                  to={targetUrl}
                  className="flex items-center justify-between gap-4 p-4 sm:p-5 hover:bg-[#F5F8F4] transition-colors group"
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-[#EDF4F0] text-[#133E30] font-mono text-sm font-bold flex items-center justify-center shrink-0 tabular-metric">
                      {String(i + 1).padStart(2, "0")}
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-heading font-bold text-sm sm:text-base text-[#10261F] group-hover:text-[#133E30] transition-colors truncate">
                        {topic.name}
                      </h3>
                      <p className="text-xs text-[#647971] mt-0.5">
                        {topic.form_level || studentLevelDisplay} · {selectedSubject.name}
                      </p>
                    </div>
                  </div>

                  {kenaliSifarPublishedVersion(singleLesson) ? adventureAction(singleLesson, "Mulakan Pengembaraan") : (
                  <span className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#133E30] group-hover:bg-[#1B5441] text-white font-semibold text-xs shrink-0 whitespace-nowrap transition-colors">
                    <Play className="w-3 h-3 fill-current" />
                    <span>Teroka Bab</span>
                  </span>
                  )}
                </Link>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}