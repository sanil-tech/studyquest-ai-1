import React, { useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, Eye, Edit3, BookOpen } from "lucide-react";

export default function MissionDetailsModal({
  isOpen,
  onClose,
  title = "Senarai Misi Dijana",
  subtitle = "Pilih misi untuk pratonton atau sunting terus di Admin Studio",
  missions = [],
  onEditMission,
  onPreviewMission
}) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredMissions = useMemo(() => {
    if (!searchTerm.trim()) return missions;
    const term = searchTerm.toLowerCase();
    return missions.filter(
      (m) =>
        (m.sp_code && m.sp_code.toLowerCase().includes(term)) ||
        (m.title && m.title.toLowerCase().includes(term)) ||
        (m.subject_name && m.subject_name.toLowerCase().includes(term)) ||
        (m.year_level && m.year_level.toLowerCase().includes(term))
    );
  }, [missions, searchTerm]);

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#10261F]/50 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.96, y: 12 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.96, y: 12 }}
          className="relative w-full max-w-4xl max-h-[85vh] bg-white border border-[#DEE3D8] rounded-2xl shadow-xl overflow-hidden flex flex-col font-body"
        >
          {/* Modal Header */}
          <div className="p-6 bg-white border-b border-[#E6EBE1] flex items-center justify-between gap-4">
            <div className="space-y-1 min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#B45309]">
                Butiran Misi KSSR
              </p>
              <h2 className="font-heading text-xl font-extrabold text-[#10261F]">{title}</h2>
              <p className="text-xs text-[#586D65]">{subtitle}</p>
            </div>
            <button
              onClick={onClose}
              aria-label="Tutup modal"
              className="w-9 h-9 rounded-xl bg-[#F7F8F4] hover:bg-[#EFF4F0] border border-[#DEE3D8] text-[#586D65] flex items-center justify-center transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Search Bar */}
          <div className="p-4 bg-[#F7F8F4] border-b border-[#E6EBE1] flex items-center gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#637870] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari mengikut Kod SP, tajuk misi, subjek, atau tahun..."
                className="w-full bg-white border border-[#DEE3D8] text-[#10261F] placeholder:text-[#7A8F87] text-xs rounded-xl pl-9 pr-4 py-2.5 outline-none focus:border-[#133E30]"
              />
            </div>
            <span className="text-xs font-semibold text-[#586D65] whitespace-nowrap tabular-metric">
              {filteredMissions.length} rekod
            </span>
          </div>

          {/* Content List */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F7F8F4]">
            {filteredMissions.length === 0 ? (
              <div className="py-12 text-center text-[#586D65] space-y-2 bg-white border border-[#DEE3D8] rounded-2xl">
                <BookOpen className="w-10 h-10 mx-auto opacity-40 text-[#133E30]" />
                <p className="text-xs font-semibold">Tiada misi dijumpai untuk padanan ini.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#E6EBE1] border border-[#DEE3D8] rounded-2xl overflow-hidden bg-white">
                {filteredMissions.map((mission, idx) => (
                  <div
                    key={mission.id || idx}
                    className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:bg-[#F7F8F4] transition-colors"
                  >
                    <div className="space-y-1 min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-[#586D65] tabular-metric">
                        <span className="font-mono font-semibold text-[#133E30]">SP {mission.sp_code || "1.4.1"}</span>
                        {" · "}
                        <span>{mission.subject_name || "Matematik"}</span>
                        {" · "}
                        <span>{mission.year_level || "Tahun 1"}</span>
                        {" · "}
                        <span className="text-[#133E30] font-semibold">9/9 Langkah Lengkap</span>
                      </p>
                      <h4 className="font-heading text-sm font-bold text-[#10261F] truncate">
                        {mission.title || mission.topic_name || `Kembara SP ${mission.sp_code}`}
                      </h4>
                      <p className="text-xs text-[#586D65] truncate">
                        {mission.description || `Modul pengembaraan KSSR ${mission.year_level || "Tahun 1"} mengikut piawaian DSKP.`}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                      <button
                        onClick={() => onPreviewMission && onPreviewMission(mission)}
                        className="px-3.5 py-2 bg-white hover:bg-[#EFF4F0] border border-[#DEE3D8] text-[#133E30] text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Pratonton</span>
                      </button>
                      <button
                        onClick={() => onEditMission && onEditMission(mission)}
                        className="px-3.5 py-2 bg-[#133E30] hover:bg-[#1A5240] text-white text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors whitespace-nowrap"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Sunting</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Modal Footer */}
          <div className="p-4 bg-white border-t border-[#E6EBE1] flex justify-end">
            <button
              onClick={onClose}
              className="px-5 py-2 bg-[#F7F8F4] hover:bg-[#EFF4F0] border border-[#DEE3D8] text-[#10261F] font-semibold text-xs rounded-xl transition-colors"
            >
              Tutup
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
