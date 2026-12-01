import React, { useState } from 'react';
import { registerParent } from '../../services/authService';
import { UserPlus, Mail, Lock, User, AlertCircle } from 'lucide-react';

const RegisterPage = ({ onRegisterSuccess, onNavigateLogin }) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const session = await registerParent({ name, email, password });
      onRegisterSuccess(session);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8F4] flex flex-col items-center justify-center p-4 text-[#10261F] relative">
      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <h1 className="font-heading text-3xl sm:text-4xl font-bold text-[#133E30] tracking-tight">
            Sertai StudyQuest
          </h1>
          <p className="text-[#586D65] mt-1.5 text-sm font-medium">Bantu anak anda cemerlang hari ini.</p>
        </div>

        <div className="bg-white border border-[#DEE3D8] rounded-2xl p-6 sm:p-8 shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
          <h2 className="font-heading text-xl font-bold text-[#10261F] mb-6">Pendaftaran Ibu Bapa</h2>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center gap-3 text-rose-700 text-sm font-medium">
              <AlertCircle className="w-5 h-5 shrink-0" />
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#3C544B] mb-1.5">Nama Penuh</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586D65]" />
                <input 
                  type="text"
                  required
                  value={name}
                  onChange={e => setName(e.target.value)}
                  className="w-full bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl py-2.5 pl-10 pr-4 text-[#10261F] placeholder:text-[#637870] focus:outline-none focus:border-[#133E30] focus:ring-2 focus:ring-[#133E30]/15 transition-colors"
                  placeholder="Nama Ibu/Bapa"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C544B] mb-1.5">E-mel</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586D65]" />
                <input 
                  type="email"
                  required
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl py-2.5 pl-10 pr-4 text-[#10261F] placeholder:text-[#637870] focus:outline-none focus:border-[#133E30] focus:ring-2 focus:ring-[#133E30]/15 transition-colors"
                  placeholder="anda@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#3C544B] mb-1.5">Kata Laluan</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-[#586D65]" />
                <input 
                  type="password"
                  required
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  className="w-full bg-[#F7F8F4] border border-[#DEE3D8] rounded-xl py-2.5 pl-10 pr-4 text-[#10261F] placeholder:text-[#637870] focus:outline-none focus:border-[#133E30] focus:ring-2 focus:ring-[#133E30]/15 transition-colors"
                  placeholder="Bina kata laluan yang kuat"
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={isLoading}
              className="w-full mt-4 bg-[#133E30] hover:bg-[#1A5240] text-white font-semibold py-3 rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 whitespace-nowrap"
            >
              {isLoading ? "Mendaftar..." : "Daftar Akaun"} <UserPlus className="w-4 h-4" />
            </button>
          </form>

          <div className="mt-6 text-center border-t border-[#DEE3D8] pt-5">
            <p className="text-[#586D65] text-sm">
              Sudah mempunyai akaun?{' '}
              <button onClick={onNavigateLogin} className="text-[#133E30] hover:text-[#1A5240] font-semibold">
                Log Masuk
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
