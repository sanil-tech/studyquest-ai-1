import React, { useState, useEffect } from "react";
import { base44 } from "@/api/base44Client";
import { useNavigate } from "react-router-dom";
import {
  Users, Award, BookOpen, ChevronRight, Activity,
  AlertCircle, Gift, Lightbulb, ArrowUpRight, UserPlus, CheckCircle2, Lock
} from "lucide-react";
import ParentActionCard from "@/components/parent/ParentActionCard";
import AddChildModal from "@/components/parent/AddChildModal";
import { useViewMode } from "@/lib/ViewModeContext";

export default function ParentDashboard() {
  const navigate = useNavigate();
  const { enterChildMode, hasParentPin, openParentPinSetup } = useViewMode();

  const [children, setChildren] = useState([]);
  const [selectedChild, setSelectedChild] = useState(null);
  const [masteryData, setMasteryData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        const me = await base44.auth.me().catch(() => null);
        if (!me?.id) {
          setChildren([]);
          return;
        }

        let linkedChildren = [];
        try {
          const res = await base44.functions.invoke("fetchParentChildren");
          if (res?.data?.success && Array.isArray(res.data.children)) {
            linkedChildren = res.data.children;
          }
        } catch {
          linkedChildren = await base44.entities.User.filter({ linked_parent_id: me.id }).catch(() => []);
        }

        setChildren(linkedChildren);
        if (linkedChildren.length > 0) {
          setSelectedChild(linkedChildren[0]);
        }
      } catch (err) {
        console.error("Failed to load parent dashboard", err);
      } finally {
        setLoading(false);
      }
    };
    fetchDashboardData();
  }, []);

  useEffect(() => {
    const fetchChildMastery = async () => {
      if (!selectedChild) return;
      try {
        const mastery = await base44.entities.StudentMastery.filter({
          student_id: selectedChild.id,
        }).catch(() => []);
        setMasteryData(mastery);
      } catch (err) {
        console.error("Failed to load mastery data", err);
      }
    };
    fetchChildMastery();
  }, [selectedChild]);

  if (loading) {
    return (
      <div className="space-y-6 py-2">
        <div className="h-32 rounded-2xl bg-white border border-[#DEE3D8] animate-pulse" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-24 rounded-2xl bg-white border border-[#DEE3D8] animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  const getChildLabel = (child) =>
    child?.nickname || child?.full_name || child?.username || "Pelajar";

  const weakMastery = masteryData.filter(
    (m) =>
      m.mastery_status === "REMEDIATION_REQUIRED" ||
      (m.max_tp_achieved && m.max_tp_achieved <= 2)
  );
  const masteredCount = masteryData.filter((m) => m.max_tp_achieved >= 5).length;

  const childReportPath = selectedChild?.id
    ? `/parent/children/${selectedChild.id}`
    : "/parent/children";

  const quickLinks = [
    {
      title: "Laporan & Profil Anak",
      desc: "Semak pencapaian DSKP, kredensial PIN, dan perkembangan mengikut anak",
      icon: BookOpen,
      path: childReportPath,
    },
    {
      title: "Urus Akaun Anak",
      desc: "Tambah akaun baharu, tetapkan tahap tahun, atau kemas kini PIN",
      icon: Users,
      path: "/parent/children",
    },
    {
      title: "Ganjaran & Kelulusan",
      desc: "Luluskan tuntutan hadiah dan tetapkan sasaran motivasi",
      icon: Gift,
      path: "/parent/rewards",
    },
    {
      title: "Panduan Ibu Bapa",
      desc: "Tip praktikal menyokong tabiat belajar anak di rumah",
      icon: Lightbulb,
      path: "/parent/tips",
    },
  ];

  return (
    <div className="space-y-7 pb-8">
      {/* 1. HEADER & CHILD SWITCHER */}
      <section className="bg-white rounded-2xl border border-[#DEE3D8] p-6 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#133E30]">
              Ringkasan Penjaga
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-extrabold tracking-tight text-[#10261F] mt-1">
              Pantau perkembangan pembelajaran anak anda.
            </h1>
          </div>

          {selectedChild && (
            <button
              type="button"
              onClick={() => enterChildMode(selectedChild)}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#133E30] hover:bg-[#1B5441] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 min-h-[44px]"
            >
              <span>Buka Skrin {getChildLabel(selectedChild)}</span>
              <ArrowUpRight className="w-4 h-4 text-[#FBBF24]" />
            </button>
          )}
        </div>

        {children.length > 0 ? (
          <div className="pt-4 border-t border-[#EDF1EA] flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-[#647971] mr-2">Pelajar aktif:</span>
            {children.map((child) => {
              const active = selectedChild?.id === child.id;
              return (
                <button
                  key={child.id}
                  type="button"
                  onClick={() => setSelectedChild(child)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors ${
                    active
                      ? "bg-[#133E30] text-white"
                      : "bg-[#F2F5F0] text-[#425850] hover:bg-[#E7EDE4]"
                  }`}
                >
                  {getChildLabel(child)}
                </button>
              );
            })}
          </div>
        ) : (
          <div className="pt-4 border-t border-[#EDF1EA] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#5C726A]">
              Tiada akaun anak dipautkan lagi. Cipta profil murid pertama untuk mula memantau prestasi dan pembelajaran.
            </p>
            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#133E30] hover:bg-[#1B5441] text-white text-xs font-semibold whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tambah Anak Pertama</span>
            </button>
          </div>
        )}
      </section>

      {/* FAMILY ONBOARDING CHECKLIST (visible until PIN and first child are set) */}
      {(!hasParentPin || children.length === 0) && (
        <section className="bg-[#EDF4F0] rounded-2xl border border-[#D4E2DA] p-5 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-heading text-base font-bold text-[#10261F]">
                Persediaan Keluarga StudyQuest
              </h2>
              <p className="text-xs text-[#3C544B] mt-0.5">
                Lengkapkan langkah ringkas ini supaya anak boleh belajar dengan selamat di peranti anda.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={openParentPinSetup}
              className={`p-4 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                hasParentPin
                  ? "bg-white/70 border-[#D4E2DA]"
                  : "bg-white border-[#133E30] hover:bg-[#F7F8F4]"
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                hasParentPin ? "bg-[#133E30] text-white" : "bg-amber-50 border border-amber-200 text-amber-700"
              }`}>
                {hasParentPin ? <CheckCircle2 className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-xs font-bold text-[#10261F]">1. Kunci Penjaga (PIN)</p>
                <p className="text-[11px] text-[#586D65] mt-0.5">
                  {hasParentPin ? "PIN 4-digit telah aktif." : "Klik untuk tetapkan PIN 4-digit ibu bapa."}
                </p>
              </div>
            </button>

            <button
              type="button"
              onClick={() => setAddModalOpen(true)}
              className={`p-4 rounded-xl border text-left transition-colors flex items-start gap-3 ${
                children.length > 0
                  ? "bg-white/70 border-[#D4E2DA]"
                  : "bg-white border-[#133E30] hover:bg-[#F7F8F4]"
              }`}
            >
              <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                children.length > 0 ? "bg-[#133E30] text-white" : "bg-amber-50 border border-amber-200 text-amber-700"
              }`}>
                {children.length > 0 ? <CheckCircle2 className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
              </div>
              <div>
                <p className="text-xs font-bold text-[#10261F]">2. Profil Anak Pertama</p>
                <p className="text-[11px] text-[#586D65] mt-0.5">
                  {children.length > 0
                    ? `${children.length} profil anak telah dicipta.`
                    : "Klik untuk cipta profil, tahap tahun & PIN anak."}
                </p>
              </div>
            </button>

            <button
              type="button"
              disabled={!selectedChild}
              onClick={() => selectedChild && enterChildMode(selectedChild)}
              className="p-4 rounded-xl border border-[#DEE3D8] bg-white hover:bg-[#F7F8F4] disabled:opacity-60 text-left transition-colors flex items-start gap-3"
            >
              <div className="w-8 h-8 rounded-lg bg-[#EDF4F0] border border-[#D4E2DA] text-[#133E30] flex items-center justify-center shrink-0">
                <ArrowUpRight className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#10261F]">3. Mula Mod Anak</p>
                <p className="text-[11px] text-[#586D65] mt-0.5">
                  {selectedChild
                    ? `Buka skrin ${getChildLabel(selectedChild)} untuk mula belajar.`
                    : "Tambah anak dahulu untuk mulakan sesi."}
                </p>
              </div>
            </button>
          </div>
        </section>
      )}

      {/* 2. 3-COLUMN TABULAR KPI SUMMARY */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white rounded-2xl border border-[#DEE3D8] p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#60756D]">Topik Dikuasai (TP5–TP6)</p>
            <p className="font-heading text-3xl font-extrabold text-[#133E30] mt-1 tabular-metric">
              {masteredCount}
            </p>
            <p className="text-xs text-[#748A82] mt-1">Tahap penguasaan cemerlang</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#EAF3EE] text-[#133E30] flex items-center justify-center shrink-0">
            <Award className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DEE3D8] p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#60756D]">Jumlah Rekod Aktiviti</p>
            <p className="font-heading text-3xl font-extrabold text-[#10261F] mt-1 tabular-metric">
              {masteryData.length}
            </p>
            <p className="text-xs text-[#748A82] mt-1">Standard pembelajaran dinilai</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#F2F5F0] text-[#425850] flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#DEE3D8] p-5 flex items-start justify-between gap-3">
          <div>
            <p className="text-xs font-medium text-[#60756D]">Topik Perlu Bimbingan</p>
            <p className="font-heading text-3xl font-extrabold text-[#B45309] mt-1 tabular-metric">
              {weakMastery.length}
            </p>
            <p className="text-xs text-[#748A82] mt-1">TP1–TP2 atau pemulihan</p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-[#FEF4E6] text-[#B45309] flex items-center justify-center shrink-0">
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>
      </section>

      {/* 3. GUIDANCE & QUICK NAVIGATION */}
      <section className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-7 space-y-3.5">
          <div className="flex items-center justify-between">
            <h2 className="font-heading text-base font-bold text-[#10261F]">
              Tindakan Disyorkan
            </h2>
            {selectedChild && (
              <span className="text-xs font-medium text-[#60756D]">
                Untuk {getChildLabel(selectedChild)}
              </span>
            )}
          </div>

          {weakMastery.length > 0 ? (
            weakMastery.map((weak, idx) => (
              <ParentActionCard
                key={weak.id || idx}
                childName={getChildLabel(selectedChild)}
                weakSubtopic={weak.subtopic_id || "Konsep Asas"}
                tpLevel={weak.max_tp_achieved || 1}
                remediationHint="Bantu anak anda melengkapkan kuiz ulangkaji yang disediakan dalam Peta Subjek."
                onAction={() => navigate(childReportPath)}
              />
            ))
          ) : (
            <ParentActionCard
              childName={getChildLabel(selectedChild)}
              onAction={() => navigate(childReportPath)}
            />
          )}
        </div>

        <div className="lg:col-span-5 space-y-3.5">
          <h2 className="font-heading text-base font-bold text-[#10261F]">
            Pengurusan Penjaga
          </h2>
          <div className="bg-white rounded-2xl border border-[#DEE3D8] divide-y divide-[#EDF1EA] overflow-hidden">
            {quickLinks.map((item) => (
              <button
                key={item.path}
                type="button"
                onClick={() => navigate(item.path)}
                className="w-full flex items-center justify-between gap-3 p-4 hover:bg-[#F5F8F4] transition-colors text-left group"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#EAF3EE] text-[#133E30] flex items-center justify-center shrink-0 mt-0.5">
                    <item.icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#10261F] group-hover:text-[#133E30]">
                      {item.title}
                    </p>
                    <p className="text-xs text-[#647971] mt-0.5 leading-relaxed">
                      {item.desc}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#7E928A] shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </button>
            ))}
          </div>
        </div>
      </section>
      <AddChildModal
        open={addModalOpen}
        onOpenChange={setAddModalOpen}
        onChildAdded={(student) => {
          if (!student?.id) return;
          setChildren((prev) => {
            const exists = prev.some((c) => c.id === student.id);
            const next = exists ? prev : [...prev, student];
            return next;
          });
          setSelectedChild((prev) => prev || student);
        }}
      />
    </div>
  );
}