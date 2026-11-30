import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/lib/AuthContext";

export default function Home() {
  const { user, isLoadingAuth } = useAuth();

  if (isLoadingAuth) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-8 h-8 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const userRole = String(user?.app_role || user?.role || "").toLowerCase();

  // Admin — go to Admin Dashboard
  if (user?.role === "admin" || user?.app_role === "admin" || user?.is_admin) {
    return <Navigate to="/admin" replace />;
  }

  // Teacher — go to Teacher Dashboard
  if (userRole === "teacher") {
    return <Navigate to="/teacher" replace />;
  }

  // No role set — go to RoleSetup
  if (!userRole || !["student", "parent", "pelajar"].includes(userRole)) {
    return <Navigate to="/role-setup" replace />;
  }

  // Redirect based on role
  return <Navigate to={userRole === "parent" ? "/parent" : "/dashboard"} replace />;
}