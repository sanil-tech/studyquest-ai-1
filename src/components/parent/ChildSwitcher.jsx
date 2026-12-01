import React from 'react';
import { Users, User, Plus } from 'lucide-react';

const ChildSwitcher = ({ childrenList, activeChildId, onSwitchChild, onAddNewChild }) => {
  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-5 shadow-[0_1px_2px_rgba(16,38,31,0.04)] mb-6">
      <h3 className="font-heading text-sm font-bold text-[#10261F] flex items-center gap-2 mb-4">
        <Users className="w-4 h-4 text-[#133E30]" /> Profil Anak
      </h3>
      
      <div className="flex flex-wrap gap-3">
        {childrenList.map(child => (
          <button
            key={child.id}
            type="button"
            onClick={() => onSwitchChild(child.id)}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-xl border transition-colors ${
              activeChildId === child.id 
                ? 'bg-[#EDF4F0] border-[#133E30] ring-1 ring-[#133E30]/20' 
                : 'bg-[#F7F8F4] border-[#DEE3D8] hover:border-[#8BB5A2]'
            }`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
              activeChildId === child.id ? 'bg-[#133E30] text-white' : 'bg-[#EAEFE7] text-[#586D65]'
            }`}>
              <User className="w-4 h-4" />
            </div>
            <div className="text-left">
              <div className={`text-sm font-bold whitespace-nowrap ${activeChildId === child.id ? 'text-[#133E30]' : 'text-[#10261F]'}`}>
                {child.name}
              </div>
              <div className="text-xs text-[#586D65] whitespace-nowrap">
                {child.subject} · {child.level}
              </div>
            </div>
          </button>
        ))}

        <button 
          type="button"
          onClick={onAddNewChild}
          className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl border border-dashed border-[#D4E2DA] bg-[#F7F8F4] hover:bg-[#EDF4F0] transition-colors group whitespace-nowrap"
        >
          <div className="w-8 h-8 rounded-full bg-[#EDF4F0] flex items-center justify-center transition-colors">
            <Plus className="w-4 h-4 text-[#133E30]" />
          </div>
          <span className="text-sm font-semibold text-[#133E30]">Tambah Anak</span>
        </button>
      </div>
    </div>
  );
};

export default ChildSwitcher;
