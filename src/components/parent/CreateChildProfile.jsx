import React, { useState } from 'react';
import { User, BookOpen, GraduationCap, ChevronRight } from 'lucide-react';
import { onboardingRules } from '../../data/domainRules.js';

const CreateChildProfile = ({ onCreateProfile }) => {
  const [name, setName] = useState('');
  const [level, setLevel] = useState(onboardingRules.levels.find(l => l.active)?.id || '');
  const [curriculum, setCurriculum] = useState(onboardingRules.curriculums.find(c => c.active)?.id || '');
  const [subject, setSubject] = useState(onboardingRules.subjects.find(s => s.active)?.id || '');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    await onCreateProfile({ name, level, curriculum, subject });
    setIsLoading(false);
  };

  return (
    <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,38,31,0.04)] max-w-md mx-auto">
      <div className="text-center mb-6">
        <h2 className="font-heading text-2xl font-bold text-[#10261F]">Tambah Profil Anak</h2>
        <p className="text-[#586D65] text-sm mt-1.5">Daftar anak anda untuk memulakan pengembaraan pembelajaran.</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="block text-xs font-semibold text-[#3C544B] mb-1.5">Nama Panggilan</label>
          <div className="relative">
            <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586D65]" />
            <input 
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#10261F] placeholder:text-[#637870] focus:outline-none focus:border-[#133E30] focus:ring-1 focus:ring-[#133E30] transition-colors"
              placeholder="Cth: Ali"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3C544B] mb-1.5">Darjah / Tahun</label>
          <div className="relative">
            <GraduationCap className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586D65]" />
            <select
              value={level}
              onChange={e => setLevel(e.target.value)}
              className="w-full bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#10261F] focus:outline-none focus:border-[#133E30] focus:ring-1 focus:ring-[#133E30] transition-colors appearance-none"
            >
              {onboardingRules.levels.map(l => (
                <option key={l.id} value={l.id} disabled={!l.active}>
                  {l.name} {!l.active && '(Akan Datang)'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#3C544B] mb-1.5">Subjek Fokus</label>
          <div className="relative">
            <BookOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586D65]" />
            <select
              value={subject}
              onChange={e => setSubject(e.target.value)}
              className="w-full bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl py-2.5 pl-10 pr-4 text-sm text-[#10261F] focus:outline-none focus:border-[#133E30] focus:ring-1 focus:ring-[#133E30] transition-colors appearance-none"
            >
              {onboardingRules.subjects.map(s => (
                <option key={s.id} value={s.id} disabled={!s.active}>
                  {s.name} {!s.active && '(Akan Datang)'}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button 
          type="submit"
          disabled={isLoading}
          className="w-full mt-2 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold py-3 px-4 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
        >
          {isLoading ? "Menyimpan..." : "Cipta Profil"} <ChevronRight className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
};

export default CreateChildProfile;
