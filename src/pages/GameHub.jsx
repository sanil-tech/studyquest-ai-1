// src/pages/GameHub.jsx
// Game selection and play page — students pick a game, play it, earn rewards.
import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { getActiveStudentId } from "@/lib/rewardSystem";
import { getGamesForTopic, processGameReward, getGameProgress } from "@/lib/gameEngine";
import GameRouter from "@/components/games/GameRouter";
import {
  ArrowLeft,
  Gamepad2,
  Star,
  Loader2,
  CheckCircle2,
  Coins,
  Sparkles,
  RotateCcw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";

const GAME_ICONS = {
  matching: "🔗",
  memory: "🧠",
  sorting: "📦",
  word_builder: "🔤",
  flashcard: "🎴",
  sequence: "🔢",
  time_challenge: "⏱️",
  simulation: "🎭",
  puzzle: "🧩",
  adventure: "🗺️",
};

const DIFFICULTY_COLORS = {
  easy: "bg-emerald-100 text-emerald-700 border-emerald-200",
  medium: "bg-amber-100 text-amber-700 border-amber-200",
  hard: "bg-rose-100 text-rose-700 border-rose-200",
};

export default function GameHub() {
  const { subjectId, topicId } = useParams();
  const navigate = useNavigate();

  const [subject, setSubject] = useState(null);
  const [topic, setTopic] = useState(null);
  const [games, setGames] = useState([]);
  const [progressMap, setProgressMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeGame, setActiveGame] = useState(null);
  const [gameResult, setGameResult] = useState(null);
  const [processingReward, setProcessingReward] = useState(false);

  useEffect(() => {
    const init = async () => {
      try {
        const studentId = await getActiveStudentId();
        const [sub, top] = await Promise.all([
          base44.entities.Subject.get(subjectId),
          base44.entities.Topic.get(topicId),
        ]);
        setSubject(sub);
        setTopic(top);

        const gameList = await getGamesForTopic(sub?.name, sub?.form_level, topicId, top?.name);
        setGames(gameList);

        // Load progress for each game
        const pMap = {};
        for (const g of gameList) {
          if (!g.is_fallback) {
            const prog = await getGameProgress(studentId, g.id);
            if (prog) pMap[g.id] = prog;
          }
        }
        setProgressMap(pMap);
      } catch (e) {
        console.error("Failed to load games:", e);
      } finally {
        setLoading(false);
      }
    };
    init();
  }, [subjectId, topicId]);

  const handleGameComplete = async (score) => {
    if (!activeGame) return;
    setProcessingReward(true);

    try {
      const studentId = await getActiveStudentId();
      const reward = await processGameReward(studentId, activeGame, score);
      setGameResult({ score, reward });

      if (reward.xp > 0 || reward.coins > 0) {
        confetti({ particleCount: 100, spread: 70, origin: { y: 0.6 } });
      }
    } catch (e) {
      console.error("Reward processing failed:", e);
      setGameResult({ score, reward: null });
    } finally {
      setProcessingReward(false);
    }
  };

  const handleExitGame = () => {
    setActiveGame(null);
    setGameResult(null);
  };

  const handlePlayAgain = () => {
    setGameResult(null);
    // Re-mount the game component by toggling activeGame
    const game = activeGame;
    setActiveGame(null);
    setTimeout(() => setActiveGame(game), 100);
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#F7F8F4] space-y-3">
        <Loader2 className="w-8 h-8 text-[#133E30] animate-spin" />
        <p className="text-xs font-semibold text-[#586D65]">Menyediakan permainan...</p>
      </div>
    );
  }

  // Active game view
  if (activeGame) {
    return (
      <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] px-4 py-6">
        <div className="max-w-2xl mx-auto space-y-4">
          {/* Header */}
          <div className="flex items-center justify-between bg-white px-4 py-3.5 rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
            <button
              onClick={handleExitGame}
              className="p-2 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0] transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <div className="text-center min-w-0 px-2">
              <span className="text-[11px] font-semibold text-[#586D65] uppercase tracking-wider block">
                {GAME_ICONS[activeGame.game_type]} {activeGame.game_type.replace("_", " ")}
              </span>
              <h1 className="text-sm font-heading font-bold text-[#10261F] truncate">{activeGame.game_name}</h1>
            </div>
            <div className="w-9" />
          </div>

          {/* Instructions */}
          {!gameResult && (
            <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-start gap-2.5">
              <span className="text-lg">🐢</span>
              <p className="text-xs text-[#3C544B] font-medium pt-0.5">{activeGame.instructions}</p>
            </div>
          )}

          {/* Game or Result */}
          {gameResult ? (
            <GameResultView
              result={gameResult}
              game={activeGame}
              onPlayAgain={handlePlayAgain}
              onExit={handleExitGame}
              processing={processingReward}
            />
          ) : (
            <div className="bg-white p-5 rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
              <GameRouter game={activeGame} onComplete={handleGameComplete} />
            </div>
          )}

          {processingReward && (
            <div className="flex items-center justify-center gap-2 text-xs text-[#133E30] font-semibold">
              <Loader2 className="w-4 h-4 animate-spin" /> Mengira ganjaran anda...
            </div>
          )}
        </div>
      </div>
    );
  }

  // Game selection view
  return (
    <div className="min-h-screen bg-[#F7F8F4] text-[#10261F] px-4 py-6">
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between bg-white px-4 py-3.5 rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <button
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl bg-[#F7F8F4] border border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0] transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="text-center min-w-0 px-2">
            <span className="text-[11px] font-semibold text-[#586D65] uppercase tracking-wider block">
              Pusat Permainan
            </span>
            <h1 className="text-sm font-heading font-bold text-[#10261F] truncate">{topic?.name || "Permainan"}</h1>
          </div>
          <div className="w-9" />
        </div>

        {/* Mascot banner */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#133E30] rounded-2xl p-4 flex items-center gap-3.5 text-white shadow-sm"
        >
          <div className="w-11 h-11 rounded-xl bg-white/15 flex items-center justify-center text-2xl shrink-0">
            🐢
          </div>
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#FBBF24]">Suku Penyu</p>
            <p className="text-xs font-medium text-white/95 mt-0.5">
              Bermain sambil belajar, Pengembara Muda. Pilih permainan untuk berlatih.
            </p>
          </div>
        </motion.div>

        {/* Games grid */}
        {games.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-[#DEE3D8]">
            <Gamepad2 className="w-10 h-10 text-[#586D65] mx-auto mb-2" />
            <p className="text-sm font-semibold text-[#586D65]">Permainan akan datang tidak lama lagi.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {games.map((game, idx) => {
              const prog = progressMap[game.id];
              const masteryStars =
                prog?.mastery_level === "mastered" ? 3 :
                prog?.mastery_level === "proficient" ? 2 :
                prog ? 1 : 0;

              return (
                <button
                  key={`${game.id || idx}`}
                  onClick={() => { setActiveGame(game); setGameResult(null); }}
                  className="text-left bg-white p-4 rounded-2xl border border-[#DEE3D8] hover:border-[#133E30] hover:shadow-sm transition-all active:scale-[0.99] space-y-2.5"
                >
                  <div className="flex items-start justify-between">
                    <span className="text-2xl">{GAME_ICONS[game.game_type] || "🎮"}</span>
                    {prog && (
                      <div className="flex gap-0.5">
                        {[1, 2, 3].map((s) => (
                          <Star
                            key={s}
                            className={`w-3.5 h-3.5 ${s <= masteryStars ? "fill-amber-400 text-amber-500" : "text-[#DEE3D8]"}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                  <h3 className="text-sm font-heading font-bold text-[#10261F]">{game.game_name}</h3>
                  <p className="text-xs text-[#586D65] leading-snug">{game.instructions}</p>
                  <div className="flex items-center gap-2 pt-1 text-xs">
                    <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-lg border ${DIFFICULTY_COLORS[game.difficulty] || DIFFICULTY_COLORS.easy}`}>
                      {game.difficulty}
                    </span>
                    {prog && (
                      <span className="text-xs font-medium text-[#586D65] tabular-metric">
                        Skor: {prog.highest_score}% · {prog.attempts}x
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        )}

        {/* Back to lesson button */}
        <Button
          onClick={() => navigate(-1)}
          variant="outline"
          className="w-full h-11 rounded-xl text-xs font-semibold bg-white border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0] whitespace-nowrap"
        >
          Kembali ke Pelajaran
        </Button>
      </div>
    </div>
  );
}

// ============================================================
// GAME RESULT VIEW
// ============================================================
function GameResultView({ result, game, onPlayAgain, onExit, processing }) {
  const { score, reward } = result;

  const feedbackMessage =
    score >= 80 ? "Hebat Pengembara. Anda semakin mahir." :
    score >= 50 ? "Bagus. Teruskan berlatih untuk lebih mahir." :
    "Cuba lagi. Mari lihat petunjuk Suku.";

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white p-6 rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] space-y-5 text-center"
    >
      {/* Score circle */}
      <div className="flex flex-col items-center gap-2">
        <div className={`w-20 h-20 rounded-full flex items-center justify-center text-2xl font-heading font-bold border-4 tabular-metric ${
          score >= 80 ? "bg-[#EDF4F0] border-[#133E30] text-[#133E30]" :
          score >= 50 ? "bg-amber-50 border-amber-500 text-amber-700" :
          "bg-rose-50 border-rose-500 text-rose-700"
        }`}>
          {score}%
        </div>
        <p className="text-sm font-heading font-bold text-[#10261F]">{feedbackMessage}</p>
      </div>

      {/* Rewards */}
      {reward && !processing && (
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-[#EDF4F0] border border-[#D4E2DA] rounded-2xl p-3">
            <div className="flex items-center justify-center gap-1">
              <Sparkles className="w-4 h-4 text-[#133E30]" />
              <span className="text-xl font-heading font-bold text-[#133E30] tabular-metric">+{reward.xp}</span>
            </div>
            <p className="text-xs font-semibold text-[#3C544B] mt-0.5">XP</p>
          </div>
          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3">
            <div className="flex items-center justify-center gap-1">
              <Coins className="w-4 h-4 text-amber-600" />
              <span className="text-xl font-heading font-bold text-amber-800 tabular-metric">+{reward.coins}</span>
            </div>
            <p className="text-xs font-semibold text-amber-700 mt-0.5">Koin</p>
          </div>
        </div>
      )}

      {/* Reward type badge */}
      {reward && !processing && (
        <div className="flex justify-center">
          {reward.isFirstCompletion && (
            <span className="text-xs font-semibold bg-[#EDF4F0] border border-[#D4E2DA] text-[#133E30] px-3 py-1 rounded-lg">
              Selesai Pertama
            </span>
          )}
          {reward.badgeEarned && (
            <span className="text-xs font-semibold bg-amber-50 border border-amber-200 text-amber-800 px-3 py-1 rounded-lg">
              {reward.badgeEarned.icon} {reward.badgeEarned.name}
            </span>
          )}
          {reward.improved && !reward.isFirstCompletion && !reward.badgeEarned && (
            <span className="text-xs font-semibold bg-[#EDF4F0] border border-[#D4E2DA] text-[#133E30] px-3 py-1 rounded-lg">
              Peningkatan Skor
            </span>
          )}
          {!reward.isFirstCompletion && !reward.improved && !reward.badgeEarned && (
            <span className="text-xs font-semibold bg-[#F7F8F4] border border-[#DEE3D8] text-[#586D65] px-3 py-1 rounded-lg">
              Latihan Tambahan
            </span>
          )}
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-2.5">
        <Button
          onClick={onPlayAgain}
          variant="outline"
          className="flex-1 h-11 rounded-xl text-xs font-semibold bg-white border-[#DEE3D8] text-[#133E30] hover:bg-[#EFF4F0] whitespace-nowrap"
        >
          <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Main Lagi
        </Button>
        <Button
          onClick={onExit}
          className="flex-1 h-11 rounded-xl text-xs font-semibold bg-[#133E30] hover:bg-[#1A5240] text-white whitespace-nowrap"
        >
          <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" /> Selesai
        </Button>
      </div>
    </motion.div>
  );
}