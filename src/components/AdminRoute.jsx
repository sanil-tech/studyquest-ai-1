import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

/**
 * Admin-only route guard.
 * Verifies administrator privilege strictly from the authenticated AuthContext user
 * (never trusts unverified localStorage state).
 */
export default function AdminRoute() {
  const { user, isAuthenticated, isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  const isAdmin =
    isAuthenticated &&
    (user?.role === "admin" || user?.app_role === "admin" || user?.is_admin === true);

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}