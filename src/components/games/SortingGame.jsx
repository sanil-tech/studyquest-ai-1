// src/components/games/SortingGame.jsx
// Sort items into categories by tapping.
import React, { useState, useEffect, useMemo } from "react";
import { CheckCircle2 } from "lucide-react";

const safeJsonParse = (str, fallback = {}) => {
  if (!str) return fallback;
  if (typeof str === "object") return str;
  try { return JSON.parse(String(str).trim()); } catch { return fallback; }
};

const shuffleArray = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

export default function SortingGame({ gameData, onComplete }) {
  const data = useMemo(() => safeJsonParse(gameData, {}), [gameData]);
  const categories = data.categories || [];
  const items = data.items || [];

  const [pool, setPool] = useState([]);
  const [placed, setPlaced] = useState({});
  const [selectedItem, setSelectedItem] = useState(null);
  const [wrongItem, setWrongItem] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [correct, setCorrect] = useState(0);

  useEffect(() => {
    if (items.length > 0) {
      setPool(shuffleArray(items.map((it, i) => ({ ...it, idx: i }))));
      setPlaced({});
      setAttempts(0);
      setCorrect(0);
      setSelectedItem(null);
    }
  }, [gameData]);

  const handleCategoryClick = (category) => {
    if (!selectedItem) return;
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (selectedItem.category === category) {
      // Correct!
      const newPlaced = { ...placed, [selectedItem.idx]: category };
      setPlaced(newPlaced);
      setCorrect(correct + 1);
      setSelectedItem(null);

      if (Object.keys(newPlaced).length === items.length) {
        const score = Math.round((correct + 1) / newAttempts * 100);
        setTimeout(() => onComplete(Math.min(100, Math.max(0, score))), 500);
      }
    } else {
      // Wrong
      setWrongItem(selectedItem.idx);
      setTimeout(() => {
        setWrongItem(null);
        setSelectedItem(null);
      }, 800);
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-8 text-stone-500 text-sm">
        Data permainan tidak dijumpai.
      </div>
    );
  }

  const remainingItems = pool.filter((it) => !placed[it.idx]);

  return (
    <div className="space-y-4">
      {/* Progress */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2.5 bg-[#EFF4F0] rounded-full overflow-hidden border border-[#DEE3D8]">
          <div
            className="h-full bg-[#133E30] rounded-full transition-all duration-500"
            style={{ width: `${(Object.keys(placed).length / items.length) * 100}%` }}
          />
        </div>
        <span className="text-xs font-bold text-[#133E30] tabular-metric">
          {Object.keys(placed).length}/{items.length}
        </span>
      </div>

      {/* Item pool */}
      <div className="bg-[#F7F8F4] rounded-2xl p-4 border border-dashed border-[#D4E2DA]">
        <p className="text-xs font-semibold text-[#586D65] mb-2 text-center">Item untuk disusun:</p>
        {remainingItems.length === 0 ? (
          <p className="text-center text-xs text-[#133E30] font-semibold py-2">Semua item telah disusun.</p>
        ) : (
          <div className="flex flex-wrap gap-2 justify-center">
            {remainingItems.map((it) => {
              const isSelected = selectedItem?.idx === it.idx;
              const isWrong = wrongItem === it.idx;
              return (
                <button
                  key={it.idx}
                  onClick={() => setSelectedItem(it)}
                  className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-colors ${
                    isWrong
                      ? "bg-rose-50 border-rose-300 text-rose-700 animate-pulse"
                      : isSelected
                      ? "bg-[#133E30] border-[#133E30] text-white shadow-sm"
                      : "bg-white border-[#DEE3D8] text-[#10261F] hover:border-[#133E30]/50"
                  }`}
                >
                  {it.value}
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Category buckets */}
      <div className={`grid gap-3 ${categories.length === 2 ? "grid-cols-2" : categories.length === 3 ? "grid-cols-3" : "grid-cols-2"}`}>
        {categories.map((cat) => {
          const itemsInCat = pool.filter((it) => placed[it.idx] === cat);
          return (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              disabled={!selectedItem}
              className={`p-4 rounded-2xl border min-h-[100px] flex flex-col items-center justify-center gap-2 transition-colors ${
                selectedItem
                  ? "bg-amber-50 border-amber-300 hover:bg-amber-100 cursor-pointer"
                  : "bg-white border-[#DEE3D8] cursor-not-allowed"
              }`}
            >
              <span className="text-xs font-bold text-[#10261F] text-center">{cat}</span>
              {itemsInCat.length > 0 && (
                <div className="flex flex-wrap gap-1 justify-center mt-1">
                  {itemsInCat.map((it) => (
                    <span key={it.idx} className="text-xs bg-[#EDF4F0] text-[#133E30] border border-[#D4E2DA] px-2 py-0.5 rounded-md font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> {it.value}
                    </span>
                  ))}
                </div>
              )}
            </button>
          );
        })}
      </div>

      <p className="text-center text-xs text-[#586D65] font-medium">
        {selectedItem
          ? `Ketik kategori yang betul untuk "${selectedItem.value}"`
          : "Ketik item untuk dipilih, kemudian pilih kategori."}
      </p>
    </div>
  );
}