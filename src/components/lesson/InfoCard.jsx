import React from "react";
import { motion } from "framer-motion";

const cardStyles = {
  remember: { bg: "bg-[#EDF4F0]", border: "border-[#D4E2DA]", icon: "💡", title: "Remember", titleColor: "text-[#133E30]" },
  example: { bg: "bg-white", border: "border-[#DEE3D8]", icon: "📖", title: "Example", titleColor: "text-[#133E30]" },
  mistake: { bg: "bg-amber-50", border: "border-amber-200", icon: "⚠️", title: "Common Mistake", titleColor: "text-[#B45309]" },
  tip: { bg: "bg-[#EDF4F0]", border: "border-[#D4E2DA]", icon: "🎯", title: "Tip", titleColor: "text-[#133E30]" },
  fact: { bg: "bg-[#F7F8F4]", border: "border-[#DEE3D8]", icon: "🧠", title: "Did You Know?", titleColor: "text-[#10261F]" },
  story: { bg: "bg-amber-50/70", border: "border-amber-200", icon: "📚", title: "Real-Life Story", titleColor: "text-[#B45309]" },
};

export default function InfoCard({ type = "remember", title, children }) {
  const style = cardStyles[type] || cardStyles.remember;

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className={`${style.bg} ${style.border} border rounded-2xl p-4 my-4 text-[#10261F]`}
    >
      <div className="flex items-center gap-2 mb-2">
        <span className="text-lg">{style.icon}</span>
        <h4 className={`font-heading font-bold text-sm ${style.titleColor}`}>{title || style.title}</h4>
      </div>
      <div className="text-sm text-[#3C544B] leading-relaxed">{children}</div>
    </motion.div>
  );
}