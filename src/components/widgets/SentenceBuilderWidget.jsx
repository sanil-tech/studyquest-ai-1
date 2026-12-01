import React, { useState, useEffect } from "react";
import { CheckCircle2, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import confetti from "canvas-confetti";

export default function SentenceBuilderWidget({ 
  targetSentence = "Ahmad membaca buku di perpustakaan", 
  wordBank = null,
  onComplete, 
  isCompleted,
  onMistake
}) {
  const [availableWords, setAvailableWords] = useState([]);
  const [selectedWords, setSelectedWords] = useState([]);
  const [isCorrect, setIsCorrect] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);

  // Initialize and scramble words on mount
  useEffect(() => {
    if (isCompleted) {
      const correctWords = targetSentence.split(" ").filter(w => w.trim());
      setSelectedWords(correctWords.map((w, i) => ({ id: `w-${i}`, word: w })));
      setAvailableWords([]);
      setIsCorrect(true);
      return;
    }

    let wordsToScramble = [];
    if (wordBank && Array.isArray(wordBank) && wordBank.length > 0) {
      wordsToScramble = [...wordBank];
    } else {
      wordsToScramble = targetSentence.split(" ").filter(w => w.trim());
    }

    // Fisher-Yates shuffle
    const shuffled = [...wordsToScramble];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    // Map to objects with unique IDs to handle duplicate words
    setAvailableWords(shuffled.map((w, i) => ({ id: `av-${i}`, word: w })));
    setSelectedWords([]);
  }, [targetSentence, wordBank, isCompleted]);

  const handleSelectWord = (wordObj) => {
    if (isCorrect) return;
    setAvailableWords(prev => prev.filter(w => w.id !== wordObj.id));
    setSelectedWords(prev => [...prev, wordObj]);
  };

  const handleDeselectWord = (wordObj) => {
    if (isCorrect) return;
    setSelectedWords(prev => prev.filter(w => w.id !== wordObj.id));
    setAvailableWords(prev => [...prev, wordObj]);
  };

  const handleReset = () => {
    if (isCorrect) return;
    setAvailableWords(prev => [...prev, ...selectedWords]);
    setSelectedWords([]);
    setShowFeedback(false);
  };

  const handleCheck = () => {
    const currentSentence = selectedWords.map(w => w.word).join(" ").trim().toLowerCase();
    const target = targetSentence.trim().toLowerCase();

    if (currentSentence === target) {
      setIsCorrect(true);
      setShowFeedback(true);
      confetti({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      if (onComplete && !isCompleted) {
        onComplete();
      }
    } else {
      setShowFeedback(true);
      setTimeout(() => setShowFeedback(false), 3000);
      if (onMistake) {
        onMistake('UNKNOWN_MISTAKE');
      }
    }
  };

  return (
    <div className="p-6 bg-white border border-[#DEE3D8] rounded-2xl space-y-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
      <div className="text-center space-y-1.5">
        <h3 className="font-heading text-xl font-bold text-[#133E30]">Bina Ayat</h3>
        <p className="text-sm font-medium text-[#3C544B]">
          Susun perkataan di bawah untuk membentuk ayat yang betul.
        </p>
      </div>

      {/* Ayat Anda (Selected Words) */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-[#586D65]">Ayat Anda</span>
          {selectedWords.length > 0 && !isCorrect && (
            <button 
              onClick={handleReset}
              className="text-xs font-semibold text-rose-700 hover:text-rose-800 flex items-center gap-1 bg-rose-50 px-2.5 py-1 rounded-lg border border-rose-200 transition-colors"
            >
              <RotateCcw className="w-3 h-3" /> Padam Semua
            </button>
          )}
        </div>
        
        <div className={`
          min-h-[80px] p-4 rounded-xl border flex flex-wrap content-start gap-2 transition-colors
          ${isCorrect ? 'bg-[#EDF4F0] border-[#133E30]' : 
            showFeedback ? 'bg-rose-50 border-rose-300' : 'bg-[#F7F8F4] border-[#DEE3D8]'}
        `}>
          {selectedWords.length === 0 && (
             <span className="text-sm font-medium text-[#586D65] my-auto mx-auto">
               Klik perkataan di bawah untuk menyusun ayat...
             </span>
          )}
          {selectedWords.map((w) => (
            <button
              key={w.id}
              onClick={() => handleDeselectWord(w)}
              disabled={isCorrect}
              className={`
                px-3.5 py-2 rounded-xl text-sm font-semibold transition-colors
                ${isCorrect ? 'bg-[#133E30] text-white cursor-default border border-[#133E30]' : 'bg-white hover:bg-[#EFF4F0] text-[#10261F] border border-[#DEE3D8] shadow-xs'}
              `}
            >
              {w.word}
            </button>
          ))}
        </div>
        {showFeedback && !isCorrect && (
          <p className="text-rose-700 font-semibold text-xs pl-1">Cuba lagi! Susun perkataan mengikut urutan yang betul.</p>
        )}
      </div>

      {/* Pilihan Perkataan (Word Pool) */}
      {!isCorrect && (
        <div className="space-y-2">
          <span className="text-xs font-semibold text-[#586D65]">Pilihan Perkataan</span>
          <div className="p-4 bg-[#EFF4F0] border border-[#D4E2DA] rounded-xl flex flex-wrap gap-2 min-h-[80px] content-start">
            {availableWords.map((w) => (
              <button
                key={w.id}
                onClick={() => handleSelectWord(w)}
                className="px-3.5 py-2 bg-[#133E30] hover:bg-[#1A5240] text-white rounded-xl text-sm font-semibold transition-colors"
              >
                {w.word}
              </button>
            ))}
            {availableWords.length === 0 && selectedWords.length > 0 && (
              <span className="text-sm font-medium text-[#586D65] my-auto mx-auto">
                Semua perkataan telah dipilih.
              </span>
            )}
          </div>
        </div>
      )}

      {/* Action Area */}
      <div className="flex flex-col items-center gap-4 pt-4 border-t border-[#DEE3D8]">
        {!isCorrect ? (
          <Button 
            onClick={handleCheck}
            disabled={selectedWords.length === 0}
            className="w-full sm:w-auto px-8 h-11 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold text-sm rounded-xl transition-colors disabled:opacity-50"
          >
            Semak Jawapan
          </Button>
        ) : (
          <div className="px-5 py-3 bg-[#EDF4F0] border border-[#D4E2DA] rounded-xl flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[#133E30]" />
            <span className="text-[#133E30] font-semibold text-sm">Tahniah! Ayat berjaya dibina.</span>
          </div>
        )}
      </div>
    </div>
  );
}
