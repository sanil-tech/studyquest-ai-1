// src/pages/WalletPage.jsx
import React, { useState, useEffect } from "react";
import { 
  Coins, 
  ArrowUpRight, 
  ArrowDownRight, 
  Clock, 
  Sparkles, 
  TrendingUp
} from "lucide-react";
import { motion } from "framer-motion";
import { recordTimeLabel, malaysiaRecordDateTime } from "@/lib/recordTime.mjs";
import { useStudentData } from "@/hooks/useStudentData";

export default function WalletPage() {
  const [wallet, setWallet] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [studentName, setStudentName] = useState("Penjelajah");
  const [currentPage, setCurrentPage] = useState(1);
  const { data, loading, studentUser } = useStudentData();

  useEffect(() => {
    if (data) {
      setWallet(data.wallet || { balance: 0 });
      setTransactions(data.transactions || []);
      setStudentName(studentUser?.nickname || studentUser?.full_name || "Penjelajah");
    } else if (!loading) {
      setWallet({ balance: 0 });
      setTransactions([]);
    }
  }, [data, loading, studentUser]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[65vh] space-y-4 bg-[#F7F8F4]">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 2, ease: "linear" }}>
          <Sparkles className="w-10 h-10 text-[#133E30]" />
        </motion.div>
        <p className="text-sm font-semibold text-[#3C544B]">
          Otan sedang mengira Syiling Emas...
        </p>
      </div>
    );
  }

  const currentBalance = wallet?.balance || 0;
  const pageSize = 5;
  const totalPages = Math.ceil(transactions.length / pageSize);
  const paginatedTransactions = transactions.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="min-h-screen bg-[#F7F8F4] pb-24 pt-8 text-[#10261F]">
      <div className="space-y-8 max-w-3xl mx-auto px-4">
        
        {/* 1. HERO LEAF VAULT CARD */}
        <motion.div
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.2 }}
          className="relative overflow-hidden bg-[#133E30] border border-[#1E5845] rounded-2xl p-8 sm:p-10 text-center text-white shadow-[0_1px_2px_rgba(16,38,31,0.06)]"
        >
          <div className="relative z-10 flex flex-col items-center">
            <p className="text-xs font-semibold text-[#FBBF24] tracking-wide">
              Kantung Syiling Emas · Milik {studentName}
            </p>
            
            {/* Main Balance Display */}
            <div className="flex items-center justify-center gap-3 mt-3">
              <h1 className="font-heading text-5xl sm:text-6xl font-bold tracking-tight tabular-metric text-white">
                {currentBalance}
              </h1>
              <Coins className="w-11 h-11 sm:w-12 sm:h-12 text-[#FBBF24]" />
            </div>

            <p className="text-xs sm:text-sm font-medium text-[#D6E5DD] mt-4 bg-white/10 px-5 py-2.5 rounded-xl border border-white/15 max-w-md">
              Kumpul Syiling Emas daripada Misi & Kuiz untuk menebus ganjaran hebat.
            </p>
          </div>
        </motion.div>

        {/* 2. TRANSACTION HISTORY LEDGER */}
        <div className="space-y-4">
          <div className="flex items-center justify-between px-1">
            <h2 className="font-heading text-xl font-bold text-[#10261F] flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-[#133E30]" />
              <span>Sejarah Kutipan Syiling</span>
            </h2>
            <span className="text-xs font-medium text-[#586D65] tabular-metric">
              {transactions.length} rekod
            </span>
          </div>

          {transactions.length === 0 ? (
            <div className="text-center py-14 bg-white rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] max-w-md mx-auto p-6">
              <div className="w-14 h-14 bg-[#EDF4F0] rounded-full flex items-center justify-center mx-auto mb-4 border border-[#D4E2DA]">
                <Coins className="w-7 h-7 text-[#133E30]" />
              </div>
              <h3 className="font-heading font-bold text-[#10261F] text-lg">Kantung Masih Kosong</h3>
              <p className="text-[#586D65] text-xs sm:text-sm font-medium mt-1.5 max-w-xs mx-auto">
                Belum ada syiling dikutip. Selesaikan cabaran kuiz dan bacaan nota untuk mula mengisi kantung anda.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {paginatedTransactions.map((tx, i) => {
                const isEarn = tx.type === "earn" || (tx.amount && tx.amount > 0);
                
                return (
                  <motion.div
                    key={tx.id || i}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: Math.min(i * 0.03, 0.3) }}
                    className="flex items-center justify-between p-4 bg-white rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)] hover:border-[#133E30]/40 transition-colors group"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {/* Icon Indicator */}
                      <div className={`w-11 h-11 rounded-xl flex items-center justify-center border shrink-0 ${
                        isEarn 
                          ? "bg-[#EDF4F0] border-[#D4E2DA] text-[#133E30]" 
                          : "bg-rose-50 border-rose-200 text-rose-700"
                      }`}>
                        {isEarn ? (
                          <ArrowUpRight className="w-5 h-5" />
                        ) : (
                          <ArrowDownRight className="w-5 h-5" />
                        )}
                      </div>

                      {/* Transaction Info */}
                      <div className="min-w-0">
                        <p className="text-sm sm:text-base font-bold text-[#10261F] truncate group-hover:text-[#133E30] transition-colors">
                          {tx.reason || (isEarn ? "Misi Diselesaikan" : "Ganjaran Ditebus")}
                        </p>
                        <p className="text-xs text-[#586D65] font-medium flex items-center gap-1 mt-0.5" title={malaysiaRecordDateTime(tx.created_date)}>
                          <Clock className="w-3.5 h-3.5 text-[#637870]" />
                          {recordTimeLabel(tx.created_date)}
                        </p>
                      </div>
                    </div>

                    {/* Amount */}
                    <div className={`flex items-center gap-1 font-bold text-sm sm:text-base tabular-metric shrink-0 ${
                      isEarn ? "text-[#133E30]" : "text-rose-700"
                    }`}>
                      <span>{isEarn ? "+" : "-"}{Math.abs(tx.amount || 0)}</span>
                      <Coins className={`w-4 h-4 ${isEarn ? "text-[#D97706]" : "text-rose-600"}`} />
                    </div>
                  </motion.div>
                );
              })}

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-4 py-2 rounded-xl font-semibold text-sm bg-white border border-[#DEE3D8] text-[#133E30] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EFF4F0] transition-colors whitespace-nowrap"
                  >
                    ← Sebelum
                  </button>
                  <span className="text-xs font-semibold text-[#586D65] tabular-metric px-2">
                    {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                    className="px-4 py-2 rounded-xl font-semibold text-sm bg-white border border-[#DEE3D8] text-[#133E30] disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[#EFF4F0] transition-colors whitespace-nowrap"
                  >
                    Seterus →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}