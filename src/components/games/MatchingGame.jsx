// src/components/games/MatchingGame.jsx
// Tap-to-match game: students match pairs from two columns.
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

export default function MatchingGame({ gameData, onComplete }) {
  const data = useMemo(() => safeJsonParse(gameData, {}), [gameData]);
  const pairs = data.pairs || [];

  const [leftCol, setLeftCol] = useState([]);
  const [rightCol, setRightCol] = useState([]);
  const [selectedLeft, setSelectedLeft] = useState(null);
  const [matchedKeys, setMatchedKeys] = useState([]);
  const [wrongFlash, setWrongFlash] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [correct, setCorrect] = useState(0);

  useEffect(() => {
    if (pairs.length > 0) {
      setLeftCol(shuffleArray(pairs.map((p, i) => ({ text: p.left, key: i }))));
      setRightCol(shuffleArray(pairs.map((p, i) => ({ text: p.right, key: i }))));
      setMatchedKeys([]);
      setSelectedLeft(null);
      setAttempts(0);
      setCorrect(0);
    }
  }, [gameData]);

  const handleLeftClick = (key) => {
    if (matchedKeys.includes(key)) return;
    setSelectedLeft(key);
  };

  const handleRightClick = (key) => {
    if (matchedKeys.includes(key) || selectedLeft === null) return;
    const newAttempts = attempts + 1;
    setAttempts(newAttempts);

    if (selectedLeft === key) {
      // Correct match!
      const newMatched = [...matchedKeys, key];
      setMatchedKeys(newMatched);
      setCorrect(correct + 1);
      setSelectedLeft(null);

      if (newMatched.length === pairs.length) {
        const score = Math.round((correct + 1) / newAttempts * 100);
        setTimeout(() => onComplete(Math.min(100, Math.max(0, score))), 600);
      }
    } else {
      // Wrong match
      setWrongFlash({ left: selectedLeft, right: key });
      setTimeout(() => {
        setWrongFlash(null);
        setSelectedLeft(null);
      }, 800);
    }
  };

  if (pairs.length === 0) {
    return (
      <div className="text-center py-8 text-stone-500 text-sm">
        Data permainan tidak dijumpai.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* Progress bar */}
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2.5 bg-[#EFF4F0] rounded-full overflow-hidden border border-[#DEE3D8]">
          <div
            className="h-full bg-[#133E30] rounded-full transition-all duration-500"
            style={{ width: `${(matchedKeys.length / pairs.length) * 100}%` }}
          />
        </div>
        <span className="text-xs font-bold text-[#133E30] tabular-metric">
          {matchedKeys.length}/{pairs.length}
        </span>
      </div>

      {/* Two columns */}
      <div className="grid grid-cols-2 gap-3">
        {/* Left column */}
        <div className="space-y-2.5">
          {leftCol.map((item) => {
            const isMatched = matchedKeys.includes(item.key);
            const isSelected = selectedLeft === item.key;
            const isWrong = wrongFlash?.left === item.key;
            return (
              <button
                key={`L-${item.key}`}
                onClick={() => handleLeftClick(item.key)}
                disabled={isMatched}
                className={`w-full p-4 rounded-xl border-2 text-sm font-semibold transition-colors min-h-[60px] flex items-center justify-center ${
                  isMatched
                    ? "bg-[#EDF4F0] border-[#D4E2DA] text-[#133E30] opacity-60"
                    : isWrong
                    ? "bg-rose-50 border-rose-300 text-rose-700 animate-pulse"
                    : isSelected
                    ? "bg-[#133E30] border-[#133E30] text-white shadow-sm"
                    : "bg-white border-[#DEE3D8] text-[#10261F] hover:border-[#133E30]/50 hover:bg-[#F7F8F4]"
                }`}
              >
                {isMatched && <CheckCircle2 className="w-4 h-4 mr-1.5" />}
                {item.text}
              </button>
            );
          })}
        </div>

        {/* Right column */}
        <div className="space-y-2.5">
          {rightCol.map((item) => {
            const isMatched = matchedKeys.includes(item.key);
            const isWrong = wrongFlash?.right === item.key;
            return (
              <button
                key={`R-${item.key}`}
                onClick={() => handleRightClick(item.key)}
                disabled={isMatched || selectedLeft === null}
                className={`w-full p-4 rounded-xl border-2 text-sm font-semibold transition-colors min-h-[60px] flex items-center justify-center ${
                  isMatched
                    ? "bg-[#EDF4F0] border-[#D4E2DA] text-[#133E30] opacity-60"
                    : isWrong
                    ? "bg-rose-50 border-rose-300 text-rose-700 animate-pulse"
                    : selectedLeft !== null
                    ? "bg-white border-[#F59E0B] text-[#10261F] hover:bg-amber-50 cursor-pointer"
                    : "bg-[#F7F8F4] border-[#DEE3D8] text-[#637870] cursor-not-allowed"
                }`}
              >
                {isMatched && <CheckCircle2 className="w-4 h-4 mr-1.5" />}
                {item.text}
              </button>
            );
          })}
        </div>
      </div>

      <p className="text-center text-xs text-[#586D65] font-medium">
        {selectedLeft === null
          ? "Ketik kad di sebelah kiri untuk mula."
          : "Sekarang ketik kad yang sepadan di sebelah kanan."}
      </p>
    </div>
  );
}