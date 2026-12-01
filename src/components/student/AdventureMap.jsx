import React from 'react';
import { Map, Lock, CheckCircle2 } from 'lucide-react';
import worldMap from '../../data/worldMap.json';

const AdventureMap = ({ currentWorldId, masteryProfile }) => {
  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 shadow-[0_1px_2px_rgba(16,38,31,0.04)] font-body">
      <h2 className="font-heading text-xl font-bold text-[#10261F] flex items-center gap-2 mb-5">
        <Map className="w-5 h-5 text-[#133E30]" />
        Peta Pengembaraan
      </h2>

      <div className="flex flex-col gap-3">
        {worldMap.map((world, index) => {
          const isUnlocked = world.world_id <= currentWorldId;
          const isCurrent = world.world_id === currentWorldId;
          const isCompleted = world.world_id < currentWorldId;

          return (
            <div
              key={world.world_id}
              className={`p-4 rounded-xl border transition-colors flex items-center justify-between gap-4 ${
                isCurrent
                  ? "bg-[#EDF4F0] border-[#133E30]"
                  : isCompleted
                  ? "bg-[#F7F8F4] border-[#DEE3D8]"
                  : "bg-[#F7F8F4] border-[#DEE3D8] opacity-70"
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center font-bold text-lg tabular-metric ${
                  isCurrent ? "bg-[#133E30] text-white" :
                  isCompleted ? "bg-white border border-[#D4E2DA] text-[#133E30]" :
                  "bg-white border border-[#DEE3D8] text-[#637870]"
                }`}>
                  {index + 1}
                </div>
                <div>
                  <h3 className={`font-bold text-base ${isUnlocked ? 'text-[#10261F]' : 'text-[#637870]'}`}>
                    {world.name}
                  </h3>
                  <p className="text-xs text-[#586D65] mt-0.5">{world.description}</p>
                </div>
              </div>

              <div className="shrink-0">
                {isCompleted ? (
                  <CheckCircle2 className="w-5 h-5 text-[#133E30]" />
                ) : isCurrent ? (
                  <span className="text-xs font-bold text-[#133E30] bg-white px-3 py-1 rounded-lg border border-[#D4E2DA] whitespace-nowrap">
                    Lokasi Semasa
                  </span>
                ) : (
                  <div className="flex items-center gap-1.5 text-xs font-medium text-[#586D65] whitespace-nowrap">
                    <Lock className="w-3.5 h-3.5" />
                    Perlu {world.unlock_requirement.threshold}% {world.unlock_requirement.topic}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default AdventureMap;
