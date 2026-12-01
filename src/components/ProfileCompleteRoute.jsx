import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

export default function ProfileCompleteRoute() {
  const { user, isLoadingAuth } = useAuth();

  // 1. Semasa sistem sedang menyemak status pengesahan sesi
  if (isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[#F7F8F4]">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-[#D4E2DA] border-t-[#133E30] rounded-full animate-spin mx-auto mb-3" />
          <p className="text-xs text-[#586D65] font-semibold tracking-wide">Memuatkan sesi...</p>
        </div>
      </div>
    );
  }

  // 2. 🚨 ZON SEKATAN: Jika data profil dikesan belum lengkap, tendang terus ke /complete-profile
  if (!user?.profile_completed) {
    return <Navigate to="/complete-profile" replace />;
  }

  // 3. Jika profil sudah lengkap, benarkan akses ke sub-laluan (dashboard murid/parent)
  return <Outlet />;
}
