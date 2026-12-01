import { useLocation } from 'react-router-dom';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Lock, Home, AlertCircle } from 'lucide-react';


export default function PageNotFound({}) {
    const location = useLocation();
    const isAuthPath = location.pathname.includes('auth/login') || location.pathname.includes('api/apps/auth');
    const pageName = location.pathname;

    const { data: authData, isFetched } = useQuery({
        queryKey: ['user'],
        queryFn: async () => {
            try {
                const user = await base44.auth.me();
                return { user, isAuthenticated: true };
            } catch (error) {
                return { user: null, isAuthenticated: false };
            }
        }
    });

    if (isAuthPath) {
        return (
            <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F8F4] text-[#10261F]">
                <div className="max-w-md w-full text-center space-y-6 bg-white p-8 rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                    <div className="w-14 h-14 bg-[#EDF4F0] text-[#133E30] border border-[#D4E2DA] rounded-2xl flex items-center justify-center mx-auto">
                        <Lock className="w-6 h-6" />
                    </div>
                    <div className="space-y-2">
                        <h2 className="font-heading text-xl font-bold text-[#10261F]">
                            Log Masuk Pratinjau
                        </h2>
                        <p className="text-sm text-[#3C544B] leading-relaxed">
                            Log masuk Google/OAuth memerlukan sambungan pelayan terus. Dalam persekitaran pratinjau ini, sila gunakan <span className="font-semibold text-[#133E30]">Log Masuk 1-Klik Demo</span>.
                        </p>
                    </div>

                    <div className="pt-2">
                        <button 
                            onClick={() => window.location.href = '/login'} 
                            className="w-full py-3 px-4 text-sm font-semibold text-white bg-[#133E30] rounded-xl hover:bg-[#1A5240] transition-colors whitespace-nowrap"
                        >
                            Buka Portal Log Masuk Demo
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen flex items-center justify-center p-6 bg-[#F7F8F4] text-[#10261F]">
            <div className="max-w-md w-full bg-white p-8 rounded-2xl border border-[#DEE3D8] shadow-[0_1px_2px_rgba(16,38,31,0.04)]">
                <div className="text-center space-y-6">
                    {/* 404 Error Code */}
                    <div className="space-y-2">
                        <h1 className="font-heading text-6xl font-bold text-[#133E30]/25 tabular-metric">404</h1>
                        <div className="h-px w-16 bg-[#DEE3D8] mx-auto"></div>
                    </div>
                    
                    {/* Main Message */}
                    <div className="space-y-2">
                        <h2 className="font-heading text-2xl font-bold text-[#10261F]">
                            Halaman Tidak Ditemui
                        </h2>
                        <p className="text-sm text-[#3C544B] leading-relaxed">
                            Halaman <span className="font-semibold text-[#10261F]">"{pageName}"</span> tidak ditemui dalam aplikasi ini.
                        </p>
                    </div>
                    
                    {/* Admin Note */}
                    {isFetched && authData?.isAuthenticated && authData.user?.role === 'admin' && (
                        <div className="mt-6 p-4 bg-amber-50 rounded-xl border border-amber-200 text-left">
                            <div className="flex items-start gap-3">
                                <AlertCircle className="w-4 h-4 text-amber-800 shrink-0 mt-0.5" />
                                <div className="space-y-1">
                                    <p className="text-sm font-semibold text-amber-900">Nota Admin</p>
                                    <p className="text-xs text-amber-800 leading-relaxed">
                                        Laluan ini belum dipetakan atau tiada halaman yang sepadan buat masa ini.
                                    </p>
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {/* Action Button */}
                    <div className="pt-2">
                        <button 
                            onClick={() => window.location.href = '/'} 
                            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#133E30] rounded-xl hover:bg-[#1A5240] transition-colors whitespace-nowrap"
                        >
                            <Home className="w-4 h-4" />
                            Kembali ke Utama
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}