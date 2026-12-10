import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import moment from "moment";
import {
  ArrowLeft, Coins, Flame, Zap, Star, Clock, UserPlus, Loader2, ChevronRight,
  KeyRound, ShieldCheck, BookOpen, X
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { loadChildrenWithStats, getChildDisplayName } from "@/lib/childUtils";
import { useViewMode } from "@/lib/ViewModeContext";
import AvatarDisplay from "@/components/avatar/AvatarDisplay";
import AddChildModal from "@/components/parent/AddChildModal";
import { getCreatureStageProgress, getCreatureById } from "@/lib/avatarSystem";
import { base44 } from "@/api/base44Client";
import { requestPortalChildSession } from "@/lib/portalChildSession.mjs";

const CARD_GRADIENTS = [
  "bg-white border-[#DEE3D8] hover:border-[#133E30]",
];

function ChildSelectionCard({ child, onSelect, index }) {
  const displayName = getChildDisplayName(child);
  const currentXP = child.realProgress?.total_xp || 0;
  const currentLevel = child.realProgress?.level || 1;
  const streakDays = child.realProgress?.streak_days || 0;
  const coins = child.wallet?.balance || 0;
  const currentMission = child.latestSession?.topic_name || "Misi Belum Mula";
  const creatureId = child.selected_creature || "mat";
  const creature = getCreatureById(creatureId);
  const stageProgress = getCreatureStageProgress(creatureId, currentXP);

  const lastActiveTime = child.realProgress?.last_study_date
    ? moment(child.realProgress.last_study_date).format("DD/MM/YYYY")
    : null;

  return (
    <motion.button
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.06 }}
      onClick={() => onSelect(child)}
      className="relative overflow-hidden rounded-2xl bg-white p-5 text-[#10261F] text-left shadow-[0_1px_2px_rgba(16,38,31,0.04)] hover:border-[#133E30] active:scale-[0.99] transition-all border border-[#DEE3D8] group"
    >
      {/* Avatar with evolution stage */}
      <div className="relative z-10 flex flex-col items-center mb-3">
        <div className="bg-[#EDF4F0] rounded-2xl p-1.5 border border-[#D4E2DA]">
          <AvatarDisplay xp={currentXP} creatureId={child.selected_creature || "mat"} size="md" variant="plain" />
        </div>
        <div className="mt-2 bg-[#133E30] text-white text-[11px] font-semibold px-2.5 py-0.5 rounded-lg flex items-center gap-1 tabular-metric">
          <Star className="w-3 h-3 text-[#FBBF24] fill-[#FBBF24]" /> Tahap {currentLevel}
        </div>
      </div>

      <h3 className="relative z-10 text-center font-heading font-bold text-lg tracking-tight truncate text-[#10261F]">{displayName}</h3>

      <p className="relative z-10 text-center text-xs text-[#133E30] font-semibold truncate mt-0.5">
        {creature.name} · {creature.rpgClass}
      </p>

      {child.full_name && child.full_name !== displayName && (
        <p className="relative z-10 text-center text-[11px] text-[#586D65] font-medium truncate">{child.full_name}</p>
      )}

      {/* Current mission */}
      <div className="relative z-10 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl px-2.5 py-1.5 mt-3 flex items-center gap-1.5">
        <BookOpen className="w-3.5 h-3.5 shrink-0 text-[#133E30]" />
        <p className="text-xs font-medium text-[#3C544B] truncate">{currentMission}</p>
      </div>

      {/* Evolution progress */}
      <div className="relative z-10 mt-3">
        <div className="flex justify-between items-center text-[11px] font-semibold text-[#586D65] mb-1">
          <span>{stageProgress.currentStage.name}</span>
          <span className="tabular-metric">{stageProgress.isMaxStage ? "MAX" : `${stageProgress.percent}%`}</span>
        </div>
        <div className="h-1.5 bg-[#EFF4F0] rounded-full overflow-hidden">
          <div className="h-full bg-[#133E30] rounded-full" style={{ width: `${stageProgress.percent}%` }} />
        </div>
      </div>

      {/* Stats grid */}
      <div className="relative z-10 grid grid-cols-3 gap-1.5 mt-3">
        <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl p-2 text-center">
          <Zap className="w-3.5 h-3.5 mx-auto text-[#133E30]" />
          <p className="text-[10px] font-semibold uppercase mt-0.5 text-[#3C544B]">XP</p>
          <p className="text-xs font-heading font-bold text-[#133E30] tabular-metric">{currentXP}</p>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-2 text-center">
          <Coins className="w-3.5 h-3.5 mx-auto text-amber-600" />
          <p className="text-[10px] font-semibold uppercase mt-0.5 text-amber-800">Koin</p>
          <p className="text-xs font-heading font-bold text-amber-900 tabular-metric">{coins}</p>
        </div>
        <div className="bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl p-2 text-center">
          <Flame className="w-3.5 h-3.5 mx-auto text-amber-600" />
          <p className="text-[10px] font-semibold uppercase mt-0.5 text-[#586D65]">Streak</p>
          <p className="text-xs font-heading font-bold text-[#10261F] tabular-metric">{streakDays}</p>
        </div>
      </div>

      {lastActiveTime && (
        <div className="relative z-10 flex items-center justify-center gap-1 mt-2.5 text-[11px] text-[#586D65]">
          <Clock className="w-3 h-3" /> Aktif: {lastActiveTime}
        </div>
      )}

      <div className="relative z-10 flex items-center justify-center gap-1 mt-3 text-xs font-semibold text-white bg-[#133E30] group-hover:bg-[#1A5240] rounded-xl py-2 px-3 w-full transition-colors whitespace-nowrap">
        Pilih Profil <ChevronRight className="w-3.5 h-3.5" />
      </div>
    </motion.button>
  );
}

function PinEntryDialog({ child, open, onOpenChange, onSuccess }) {
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");

  const displayName = getChildDisplayName(child);
  const currentXP = child?.realProgress?.total_xp || 0;

  const [verifying, setVerifying] = useState(false);
  const [showHelp, setShowHelp] = useState(false);

  const handleVerify = async () => {
    if (verifying || pin.length < 4) return;
    setError("");
    setVerifying(true);
    try {
      const sessionToken = await requestPortalChildSession(
        (name, payload) => base44.functions.invoke(name, payload),
        child,
        pin,
      );
      onSuccess(sessionToken);
    } catch (err) {
      setError(err.message || "Mod Anak belum dapat dibuka. Sila cuba sekali lagi.");
      setPin("");
    } finally {
      setVerifying(false);
    }
  };

  const handleClose = () => {
    if (verifying) return;
    setPin("");
    setError("");
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!v) handleClose(); }}>
      <DialogContent className="sm:max-w-sm rounded-2xl bg-white p-6 border-[#DEE3D8] shadow-xl overflow-hidden">
        <button onClick={handleClose} className="absolute top-3 right-3 p-1.5 rounded-full hover:bg-[#EFF4F0] transition-colors">
          <X className="w-4 h-4 text-[#586D65]" />
        </button>

        <div className="text-center space-y-3">
          <div className="flex justify-center">
            <AvatarDisplay xp={currentXP} creatureId={child?.selected_creature || "mat"} size="lg" showStage />
          </div>

          <div>
            <h3 className="text-lg font-heading font-bold text-[#10261F]">Hai, {displayName}</h3>
            <p className="text-xs text-[#586D65] font-medium mt-0.5">Masukkan PIN Murid, bukan PIN Penjaga.</p>
          </div>

          {error && (
            <div className="p-2.5 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
              {error}
            </div>
          )}

          <div className="space-y-1">
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586D65]" />
              <input
                type="password"
                maxLength={6}
                inputMode="numeric"
                disabled={verifying}
                aria-label="PIN murid"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ""))}
                onKeyDown={(e) => e.key === "Enter" && handleVerify()}
                placeholder="••••"
                autoFocus
                className="w-full pl-10 pr-3 py-3 bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl text-lg text-center tracking-[0.4em] font-heading font-bold text-[#10261F] focus:outline-none focus:border-[#133E30]"
              />
            </div>
          </div>

          <div className="space-y-2 pt-1">
            <Button
              onClick={handleVerify}
              disabled={verifying || pin.length < 4}
              className="w-full bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl font-semibold text-xs h-11 disabled:opacity-40 whitespace-nowrap"
            >
              {verifying ? "Mengesahkan PIN..." : "Mula Belajar"}
            </Button>

            <div className="flex items-center gap-2 py-1">
              <div className="flex-1 h-px bg-[#DEE3D8]" />
              <span className="text-[11px] text-[#586D65] font-semibold uppercase">atau</span>
              <div className="flex-1 h-px bg-[#DEE3D8]" />
            </div>

            <Button
              onClick={() => setShowHelp(true)}
              disabled={verifying}
              variant="outline"
              className="w-full border-[#D4E2DA] bg-[#EDF4F0] text-[#133E30] hover:bg-[#DDECE4] rounded-xl font-semibold text-xs h-10 whitespace-nowrap"
            >
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Bantuan penjaga
            </Button>
            {showHelp && <p role="status" className="text-xs text-[#3C544B]">
              PIN Murid disahkan pada akaun anak yang dipilih. Jika terlupa, tutup tetingkap ini dan pilih Urus PIN Murid dalam Portal Ibu Bapa.
            </p>}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function ChildSelectionPage() {
  const { enterChildMode } = useViewMode();
  const { state } = useLocation();
  const [children, setChildren] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedChild, setSelectedChild] = useState(null);
  const [pinDialogOpen, setPinDialogOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const loadChildren = async () => {
    try {
      const kids = await loadChildrenWithStats();
      setChildren(kids);
    } catch (err) {
      console.error("Gagal memuatkan senarai anak:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadChildren();
  }, []);

  const handleSelectChild = (child) => {
    setSelectedChild(child);
    setPinDialogOpen(true);
  };

  const requestedChildId = state?.requestedChildId;
  useEffect(() => {
    if (!requestedChildId || loading) return;
    const child = children.find((profile) => profile.id === requestedChildId);
    if (!child) return;
    setSelectedChild(child);
    setPinDialogOpen(true);
  }, [requestedChildId, loading, children]);

  const handlePinSuccess = (sessionToken) => {
    if (!selectedChild || !sessionToken) return;
    setPinDialogOpen(false);
    enterChildMode(selectedChild, sessionToken);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32 min-h-screen bg-[#F7F8F4]">
        <Loader2 className="w-8 h-8 text-[#133E30] animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] px-4 py-6">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-3">
            <Link to="/parent" className="p-2.5 bg-white border border-[#DEE3D8] rounded-xl text-[#133E30] hover:bg-[#EFF4F0] transition-colors">
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="text-xl font-heading font-bold text-[#10261F] tracking-tight">Pilih Profil Anak</h1>
              <p className="text-xs text-[#586D65]">Pilih profil pelajar untuk memulakan sesi pembelajaran.</p>
            </div>
          </div>

          <Button
            onClick={() => setAddModalOpen(true)}
            className="bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl font-semibold text-xs px-4 h-10 whitespace-nowrap"
          >
            <UserPlus className="w-4 h-4 mr-1.5" /> Tambah Anak
          </Button>
        </div>

        {children.length === 0 ? (
          <div className="bg-white rounded-2xl p-8 text-center border border-dashed border-[#DEE3D8]">
            <div className="w-14 h-14 bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl flex items-center justify-center mx-auto mb-3">
              <UserPlus className="w-7 h-7 text-[#133E30]" />
            </div>
            <p className="text-sm text-[#10261F] font-semibold mb-1">Tiada profil anak dijumpai</p>
            <p className="text-xs text-[#586D65] mb-4">Cipta profil anak pertama anda untuk memulakan pembelajaran berpandu.</p>
            <Button onClick={() => setAddModalOpen(true)} className="bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl font-semibold text-xs px-6 whitespace-nowrap">
              <UserPlus className="w-4 h-4 mr-1.5" /> Tambah Anak Sekarang
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {children.map((child, index) => (
              <ChildSelectionCard
                key={child.id}
                child={child}
                onSelect={handleSelectChild}
                index={index}
              />
            ))}
          </div>
        )}

        <AddChildModal
          open={addModalOpen}
          onOpenChange={setAddModalOpen}
          onChildAdded={() => loadChildren()}
        />

        <AnimatePresence>
          {pinDialogOpen && selectedChild && (
            <PinEntryDialog
              child={selectedChild}
              open={pinDialogOpen}
              onOpenChange={setPinDialogOpen}
              onSuccess={handlePinSuccess}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}