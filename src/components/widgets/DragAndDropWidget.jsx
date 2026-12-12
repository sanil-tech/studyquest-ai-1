// src/components/widgets/DragAndDropWidget.jsx
// Papan Aktiviti Pengisihan Mesra Kanak-kanak (Seret & Lepas ATAU Ketik Kad → Ketik Bakul)
// Tema terang Botanical Ivory dengan bakul berwarna-warni yang mudah difahami murid Tahun 1

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCcw, CheckCircle2, Sparkles, ArrowDown } from "lucide-react";
import confetti from "canvas-confetti";

const BASKET_THEMES = [
  {
    bg: "bg-[#EEF7FD]",
    activeBg: "bg-[#DDF0FC]",
    border: "border-[#AED6F1]",
    activeBorder: "border-[#2B7CB3]",
    headerText: "text-[#175580]",
    chipBg: "bg-white border-[#AED6F1] text-[#175580]",
    dot: "bg-[#2B7CB3]"
  },
  {
    bg: "bg-[#FEF8E8]",
    activeBg: "bg-[#FDEFC8]",
    border: "border-[#ECCE8A]",
    activeBorder: "border-[#C27814]",
    headerText: "text-[#8A4F09]",
    chipBg: "bg-white border-[#ECCE8A] text-[#8A4F09]",
    dot: "bg-[#D98218]"
  },
  {
    bg: "bg-[#EDF7F0]",
    activeBg: "bg-[#D8EFE0]",
    border: "border-[#AEDAC0]",
    activeBorder: "border-[#0F5132]",
    headerText: "text-[#0F5132]",
    chipBg: "bg-white border-[#AEDAC0] text-[#0F5132]",
    dot: "bg-[#0F5132]"
  },
  {
    bg: "bg-[#FDF0F3]",
    activeBg: "bg-[#FADCE4]",
    border: "border-[#EDB6C5]",
    activeBorder: "border-[#B83B5E]",
    headerText: "text-[#8C2241]",
    chipBg: "bg-white border-[#EDB6C5] text-[#8C2241]",
    dot: "bg-[#C94469]"
  }
];

export default function DragAndDropWidget({
  payload = {},
  instruction = "Isih kad ke dalam kumpulan yang betul!",
  onComplete = () => {},
  isCompleted = false,
  onMistake = () => {}
}) {
  const isSchedule = payload.target_style === "schedule";
  const targetNoun = isSchedule ? "petak" : "bakul";
  const itemsList = payload.items || [
    { id: "1", label: "50 sen", category: "emas" },
    { id: "2", label: "10 sen", category: "perak" },
    { id: "3", label: "20 sen", category: "perak" },
    { id: "4", label: "RM1", category: "emas" }
  ];

  const targetsList = payload.targets || [
    { category: "emas", title: "Tabung Emas" },
    { category: "perak", title: "Tabung Perak" }
  ];

  const [selectedItemId, setSelectedItemId] = useState(null);
  const [draggingItemId, setDraggingItemId] = useState(null);
  const [dragOverCategory, setDragOverCategory] = useState(null);
  const [placedItems, setPlacedItems] = useState({});
  const [feedback, setFeedback] = useState(null);

  const placedCount = Object.keys(placedItems).length;
  const isAllPlaced = placedCount === itemsList.length && itemsList.length > 0;

  const tryPlaceItem = (itemId, targetCategory) => {
    const item = itemsList.find((i) => i.id === itemId);
    if (!item || placedItems[itemId]) return;

    if (item.category === targetCategory) {
      const newPlaced = { ...placedItems, [itemId]: targetCategory };
      setPlacedItems(newPlaced);
      setSelectedItemId(null);
      setDraggingItemId(null);
      setDragOverCategory(null);
      const hintSuffix = item.hint ? ` (${item.hint})` : "";
      setFeedback({
        type: "success",
        message: `Hebat! "${item.label}"${hintSuffix} berada di kumpulan yang betul.`
      });

      if (Object.keys(newPlaced).length === itemsList.length) {
        confetti({ particleCount: 70, spread: 65, origin: { y: 0.6 } });
        onComplete();
      }
    } else {
      setFeedback({
        type: "error",
        message: `Cuba lagi! "${item.label}" sesuai untuk kumpulan yang lain.`
      });
      onMistake();
      setSelectedItemId(null);
      setDraggingItemId(null);
      setDragOverCategory(null);
    }
  };

  const handleSelectItem = (id) => {
    if (placedItems[id]) return;
    setSelectedItemId((prev) => (prev === id ? null : id));
    setFeedback(null);
  };

  const handlePlaceInTarget = (targetCategory) => {
    if (!selectedItemId) {
      setFeedback({
        type: "warning",
        message: `Ketik satu kad di atas dahulu, kemudian ketik ${targetNoun} ini.`
      });
      return;
    }
    tryPlaceItem(selectedItemId, targetCategory);
  };

  const handleReset = () => {
    setPlacedItems({});
    setSelectedItemId(null);
    setDraggingItemId(null);
    setDragOverCategory(null);
    setFeedback(null);
  };

  const activeItem = itemsList.find((i) => i.id === (selectedItemId || draggingItemId));

  return (
    <div className="p-4 sm:p-5 bg-[#FAF8F2] border border-[#E5DFD0] rounded-2xl space-y-5 text-left">
      {/* Header & Kemajuan Visual */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[#EAE5D8]">
        <div>
          <h4 className="text-sm sm:text-base font-bold text-[#14261D]">
            {isSchedule ? "Susun Jadual Suku" : "Papan Pengisihan Interaktif"}
          </h4>
          <p className="text-xs text-[#5C6F64] mt-0.5">
            {payload.instruction || instruction}
          </p>
        </div>
        <div className="flex items-center gap-1.5" aria-label={`Kemajuan ${placedCount} daripada ${itemsList.length}`}>
          {itemsList.map((item) => {
            const done = !!placedItems[item.id];
            return (
              <span
                key={item.id}
                className={`w-3 h-3 rounded-full transition-colors ${
                  done ? "bg-[#0F5132]" : "bg-[#DFD9CA]"
                }`}
              />
            );
          })}
          <span className="text-xs font-bold text-[#0F5132] ml-1.5 tabular-nums">
            {placedCount}/{itemsList.length}
          </span>
        </div>
      </div>

      {/* Langkah 1: Bank Kad Item */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#3A4D43]">
          <span className="w-5 h-5 rounded-md bg-[#0F5132] text-white flex items-center justify-center text-[11px]">
            1
          </span>
          <span>Ketik atau seret kad di bawah:</span>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {itemsList.map((item) => {
            const isPlaced = !!placedItems[item.id];
            const isSelected = selectedItemId === item.id;

            return (
              <button
                key={item.id}
                type="button"
                draggable={!isPlaced}
                onDragStart={(e) => {
                  if (isPlaced) return;
                  setDraggingItemId(item.id);
                  setSelectedItemId(item.id);
                  e.dataTransfer.setData("text/plain", item.id);
                }}
                onDragEnd={() => {
                  setDraggingItemId(null);
                  setDragOverCategory(null);
                }}
                onClick={() => handleSelectItem(item.id)}
                disabled={isPlaced}
                className={`min-h-[48px] px-4 py-2.5 rounded-xl text-sm sm:text-base font-bold transition-all border-2 flex items-center gap-2 ${
                  isPlaced
                    ? "bg-[#EFECE2] border-[#E2DDD0] text-[#9AA89F] line-through opacity-60 cursor-not-allowed"
                    : isSelected
                    ? "bg-[#0F5132] border-[#0F5132] text-white shadow-md -translate-y-0.5 ring-4 ring-[#0F5132]/15"
                    : "bg-white border-[#D9D3C3] text-[#14261D] hover:border-[#0F5132] hover:bg-[#F4F8F5] shadow-sm cursor-grab active:cursor-grabbing"
                }`}
              >
                {item.image_url && <img src={item.image_url} alt="" className="h-11 w-16 rounded object-cover"/>}
                <span>{item.label}</span>
                {isPlaced && <CheckCircle2 className="w-4 h-4 text-[#0F5132]" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Penunjuk arah apabila kad dipilih */}
      {activeItem && !isAllPlaced && (
        <div className="flex items-center justify-center gap-2 py-1.5 text-xs font-bold text-[#0F5132]">
          <ArrowDown className="w-4 h-4 animate-bounce" />
          <span>Masukkan &ldquo;{activeItem.label}&rdquo; ke {targetNoun} yang betul di bawah</span>
        </div>
      )}

      {/* Langkah 2: Bakul Kumpulan Sasaran */}
      <div className="space-y-2.5">
        <div className="flex items-center gap-2 text-xs font-bold text-[#3A4D43]">
          <span className="w-5 h-5 rounded-md bg-[#C27814] text-white flex items-center justify-center text-[11px]">
            2
          </span>
          <span>Ketik atau lepaskan ke dalam {targetNoun} yang betul:</span>
        </div>

        <div
          className={`grid grid-cols-1 ${
            targetsList.length === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"
          } gap-3`}
        >
          {targetsList.map((target, idx) => {
            const theme = BASKET_THEMES[idx % BASKET_THEMES.length];
            const itemsInTarget = itemsList.filter((i) => placedItems[i.id] === target.category);
            const isHighlighted = dragOverCategory === target.category || !!selectedItemId;

            return (
              <button
                key={target.category}
                type="button"
                onClick={() => handlePlaceInTarget(target.category)}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragOverCategory(target.category);
                }}
                onDragLeave={() => setDragOverCategory(null)}
                onDrop={(e) => {
                  e.preventDefault();
                  const droppedId = e.dataTransfer.getData("text/plain") || draggingItemId;
                  if (droppedId) tryPlaceItem(droppedId, target.category);
                }}
                className={`p-4 rounded-2xl border-2 text-left transition-all min-h-[124px] flex flex-col justify-between gap-3 ${
                  dragOverCategory === target.category
                    ? `${theme.activeBg} ${theme.activeBorder} scale-[1.01]`
                    : isHighlighted
                    ? `${theme.bg} ${theme.border} hover:${theme.activeBorder} border-dashed`
                    : `${theme.bg} ${theme.border}`
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full shrink-0 ${theme.dot}`} />
                  <span className={`text-sm font-bold leading-snug ${theme.headerText}`}>
                    {target.title}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 min-h-[38px] items-center">
                  {itemsInTarget.length > 0 ? (
                    itemsInTarget.map((it) => (
                      <span
                        key={it.id}
                        className={`px-3 py-1.5 rounded-xl border text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 shadow-xs ${theme.chipBg}`}
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#0F5132]" />
                        <span>{it.label}</span>
                        {it.hint && <span className="opacity-75 font-semibold">({it.hint})</span>}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-[#6B7E73] italic">
                      {selectedItemId
                        ? "Ketik sini untuk masukkan kad"
                        : isSchedule ? "Petak masih kosong..." : "Bakul masih kosong..."}
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Maklum balas lembut mesra kanak-kanak */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl border text-sm font-semibold flex items-center gap-2 ${
            feedback.type === "success"
              ? "bg-[#EBF4EE] border-[#BBD9C6] text-[#0F5132]"
              : feedback.type === "error"
              ? "bg-[#FDF2F2] border-[#F3C5C5] text-[#9C2B2B]"
              : "bg-[#FEF7E6] border-[#ECCE8A] text-[#8A4F09]"
          }`}
        >
          {feedback.type === "success" && <Sparkles className="w-4 h-4 shrink-0" />}
          <span>{feedback.message}</span>
        </div>
      )}

      {/* Kawalan bawah */}
      <div className="flex items-center gap-2.5 pt-1">
        <Button
          type="button"
          onClick={handleReset}
          variant="outline"
          className="px-4 h-11 bg-white border-[#DDD8CB] text-[#4B5F53] hover:bg-[#F3F0E6] rounded-xl text-xs font-semibold"
        >
          <RefreshCcw className="w-3.5 h-3.5 mr-1.5" /> Mula Semula
        </Button>

        <Button
          type="button"
          onClick={onComplete}
          disabled={!isAllPlaced && !isCompleted}
          className="flex-1 h-11 rounded-xl font-semibold text-sm bg-[#0F5132] hover:bg-[#0B3F27] disabled:opacity-45 text-white transition-colors"
        >
          {isAllPlaced || isCompleted
            ? "Syabas! Aktiviti Selesai"
            : `Isih Semua Kad (${placedCount}/${itemsList.length})`}
        </Button>
      </div>
    </div>
  );
}
