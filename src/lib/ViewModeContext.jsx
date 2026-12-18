// src/lib/ViewModeContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import { hashPin } from "@/lib/credentials";
import { clearChildSessionToken, setParentChildSessionToken } from "@/lib/childSessionToken";
import ParentGateModal from "@/components/parent/ParentGateModal";

const ViewModeContext = createContext();

const PARENT_ROUTE_PREFIX = "/parent";
const VIEW_MODE_KEY = "studyquest_view_mode";
const SELECTED_CHILD_KEY = "studyquest_selected_child";
const PARENT_PIN_PREFIX = "studyquest_parent_gate_pin_";

// Legacy localStorage keys used by rewardSystem.js, StudentDashboard, etc.
// These must stay in sync when entering/leaving child mode.
const LEGACY_CHILD_KEYS = [
  "active_child_session",
  "selected_child_id",
  "active_student_id",
  "active_student_name",
  "active_child",
];

export const ViewModeProvider = ({ children }) => {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  // current_user_role: derived from the authenticated user's app_role
  const currentUserRole = user?.app_role || null;
  const parentPinStorageKey = user?.id ? `${PARENT_PIN_PREFIX}${user.id}` : null;

  // active_view_mode: 'parent_mode' | 'child_mode' — persisted for refresh resilience
  const [activeViewMode, setActiveViewMode] = useState(() => {
    return localStorage.getItem(VIEW_MODE_KEY) || "parent_mode";
  });

  // selected_child_profile: { id, name, avatar, ... } or null
  const [selectedChildProfile, setSelectedChildProfile] = useState(() => {
    const stored = localStorage.getItem(SELECTED_CHILD_KEY);
    if (stored) {
      try { return JSON.parse(stored); } catch { return null; }
    }
    return null;
  });

  const [serverHasPin, setServerHasPin] = useState(Boolean(user?.parent_pin_hash));

  const [gateState, setGateState] = useState({
    open: false,
    mode: "unlock", // "unlock" | "setup"
    pendingChild: null,
    pendingChildToken: null,
    redirectPath: "/parent",
  });

  // Sync cross-device Parent Gate PIN status from server when parent authenticates
  useEffect(() => {
    if (!user?.id || String(currentUserRole || "").toLowerCase() !== "parent") {
      setServerHasPin(false);
      return;
    }
    if (user?.parent_pin_hash) {
      setServerHasPin(true);
    }
    base44.functions
      .invoke("manageParentPin", { action: "status" })
      .then((res) => {
        if (res?.data?.success && typeof res.data.has_pin === "boolean") {
          setServerHasPin(res.data.has_pin);
        }
      })
      .catch(() => {});
  }, [user?.id, user?.parent_pin_hash, currentUserRole]);

  const getStoredParentPinHash = useCallback(() => {
    if (parentPinStorageKey) {
      const localHash = localStorage.getItem(parentPinStorageKey);
      if (localHash) return localHash;
    }
    return user?.parent_pin_hash || null;
  }, [parentPinStorageKey, user?.parent_pin_hash]);

  const hasParentPin = Boolean(serverHasPin || user?.parent_pin_hash);

  const saveParentPin = useCallback(async (rawPin) => {
    const clean = String(rawPin || "").trim();
    if (!/^\d{4}$/.test(clean)) return false;

    try {
      const res = await base44.functions.invoke("manageParentPin", { action: "set_pin", pin: clean });
      const saved = res?.data ?? res;
      if (saved?.success !== true || saved.has_pin !== true) return false;
      const result = await base44.functions.invoke("manageParentPin", { action: "verify_pin", pin: clean });
      const checked = result?.data ?? result;
      if (checked?.success !== true || checked.valid !== true) return false;
      if (parentPinStorageKey) {
        try { localStorage.setItem(parentPinStorageKey, hashPin(clean)); } catch { /* server is authoritative */ }
      }
      setServerHasPin(true);
      return true;
    } catch { return false; }
  }, [parentPinStorageKey]);

  const activateChildSession = useCallback((child, sessionToken) => {
    if (!sessionToken) return;
    const childObj = typeof child === "object" && child !== null ? child : { id: child };
    setParentChildSessionToken(sessionToken,user?.id,childObj.id);
    const profile = {
      id: childObj.id,
      name: childObj.nickname || childObj.full_name || "Pelajar",
      avatar: childObj.selected_avatar || childObj.avatar_emoji || "🦧",
      selected_avatar: childObj.selected_avatar || childObj.avatar_emoji || "",
      avatar_emoji: childObj.avatar_emoji || childObj.selected_avatar || "",
      profile_picture_url: childObj.profile_picture_url || null,
      education_level: childObj.education_level || null,
    };

    setSelectedChildProfile(profile);
    localStorage.setItem(SELECTED_CHILD_KEY, JSON.stringify(profile));

    // Keep legacy keys in sync for rewardSystem.js, StudentDashboard, etc.
    localStorage.setItem("active_child_session", childObj.id);
    localStorage.setItem("selected_child_id", childObj.id);
    localStorage.setItem("active_student_id", childObj.id);
    localStorage.setItem("active_student_name", profile.name);
    localStorage.setItem("active_child", JSON.stringify(childObj));

    setActiveViewMode("child_mode");
    navigate("/dashboard");
  }, [navigate,user?.id]);

  const completeReturnToParent = useCallback((targetPath = "/parent") => {
    clearChildSessionToken();
    setActiveViewMode("parent_mode");
    setSelectedChildProfile(null);

    localStorage.removeItem(SELECTED_CHILD_KEY);
    LEGACY_CHILD_KEYS.forEach((k) => localStorage.removeItem(k));
    setGateState((prev) => ({ ...prev, open: false, pendingChild: null, pendingChildToken: null }));

    navigate(targetPath || "/parent");
  }, [navigate]);

  // LOCK GUARD: Never auto-unlock parent_mode on /parent or /premium URL visits while in child_mode.
  // Instead, keep child locked on /dashboard and open the Parent Gate verification modal.
  useEffect(() => {
    const isLockedInChildMode =
      activeViewMode === "child_mode" &&
      selectedChildProfile &&
      String(currentUserRole || "").toLowerCase() === "parent";

    if (!isLockedInChildMode) return;

    const isRestrictedParentOrPurchaseRoute =
      location.pathname.startsWith(PARENT_ROUTE_PREFIX) ||
      location.pathname.startsWith("/premium");

    if (isRestrictedParentOrPurchaseRoute) {
      const attempted = location.pathname;
      navigate("/dashboard", { replace: true });
      setGateState({
        open: true,
        mode: "unlock",
        pendingChild: null,
        redirectPath: attempted.startsWith(PARENT_ROUTE_PREFIX) || attempted.startsWith("/premium") ? attempted : "/parent",
      });
    }
  }, [activeViewMode, selectedChildProfile, currentUserRole, location.pathname, navigate]);

  // A parent mode change or a different child selected in a sibling tab ends
  // this tab's retained child credential, never transfers it to another child.
  useEffect(() => {
    if (currentUserRole!=="parent") return;
    const onStorage = event => {
      if (event.storageArea!==localStorage) return;
      if ((event.key===VIEW_MODE_KEY && event.newValue!=="child_mode") ||
          (event.key==="active_child_session" && event.newValue!==selectedChildProfile?.id) ||
          event.key===null) clearChildSessionToken();
    };
    window.addEventListener("storage",onStorage);
    return ()=>window.removeEventListener("storage",onStorage);
  },[currentUserRole,selectedChildProfile?.id]);

  // Persist view mode so refresh keeps the correct mode
  useEffect(() => {
    localStorage.setItem(VIEW_MODE_KEY, activeViewMode);
  }, [activeViewMode]);

  // Safety net: if somehow in child_mode with no child profile, fall back
  useEffect(() => {
    if (activeViewMode === "child_mode" && !selectedChildProfile) {
      setActiveViewMode("parent_mode");
    }
  }, [activeViewMode, selectedChildProfile]);

  // Reset everything when the user logs out (user transitions from truthy to null)
  const prevUserRef = useRef(user);
  useEffect(() => {
    if (prevUserRef.current && !user) {
      setActiveViewMode("parent_mode");
      setSelectedChildProfile(null);
      setServerHasPin(false);
      setGateState({ open: false, mode: "unlock", pendingChild: null, redirectPath: "/parent" });
      localStorage.removeItem(VIEW_MODE_KEY);
      localStorage.removeItem(SELECTED_CHILD_KEY);
      LEGACY_CHILD_KEYS.forEach((k) => localStorage.removeItem(k));
    }
    prevUserRef.current = user;
  }, [user]);

  // Parent selects a child to view as — requires Parent Lock PIN setup if not yet configured
  const enterChildMode = useCallback((child, sessionToken) => {
    const childId = typeof child === "object" ? child?.id : child;
    if (!childId) return;

    if (typeof sessionToken !== "string" || !sessionToken) {
      navigate("/parent/select-child", { state: { requestedChildId: childId } });
      return;
    }

    if (!hasParentPin) {
      setGateState({
        open: true,
        mode: "setup",
        pendingChild: child,
        pendingChildToken: sessionToken,
        redirectPath: "/dashboard",
      });
      return;
    }

    activateChildSession(child, sessionToken);
  }, [hasParentPin, activateChildSession, navigate]);

  // Request to exit child view — locked behind Parent Gate Modal
  const returnToParentMode = useCallback((targetPath = "/parent") => {
    const safePath = typeof targetPath === "string" ? targetPath : "/parent";
    if (activeViewMode !== "child_mode") {
      completeReturnToParent(safePath);
      return;
    }

    setGateState({
      open: true,
      mode: "unlock",
      pendingChild: null,
      redirectPath: safePath,
    });
  }, [activeViewMode, completeReturnToParent]);

  const openParentPinSetup = useCallback(() => {
    setGateState({
      open: true,
      mode: "setup",
      pendingChild: null,
      redirectPath: location.pathname || "/parent/profile",
    });
  }, [location.pathname]);

  const handleVerifyPin = async (enteredPin) => {
    // 1. Prefer server-side PBKDF2 verification when online/authenticated
    try {
      const res = await base44.functions.invoke("manageParentPin", {
        action: "verify_pin",
        pin: enteredPin,
      });
      if (res?.data?.success && res.data.has_pin) {
        if (res.data.valid) {
          completeReturnToParent(gateState.redirectPath);
          return true;
        }
        return false;
      }
    } catch {
      // Fall through to local hash check when running offline/demo
    }

    // 2. Local cache / demo fallback
    const expectedHash = getStoredParentPinHash();
    if (!expectedHash) return false;
    const isValid = hashPin(enteredPin) === expectedHash || enteredPin === expectedHash;
    if (isValid) {
      completeReturnToParent(gateState.redirectPath);
      return true;
    }
    return false;
  };

  const handleVerifyRecovery = () => {
    completeReturnToParent(gateState.redirectPath);
  };

  const handleSaveNewPin = async (newPin) => {
    const saved = await saveParentPin(newPin);
    if (!saved) return;
    const pending = gateState.pendingChild;
    const token = gateState.pendingChildToken;
    setGateState((prev) => ({ ...prev, open: false, pendingChild: null, pendingChildToken: null }));
    if (pending) {
      activateChildSession(pending, token);
    }
  };

  // Update the selected child profile in-place (e.g. avatar change on ProfilePage)
  const updateSelectedChildProfile = useCallback((updates) => {
    setSelectedChildProfile((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...updates };
      localStorage.setItem(SELECTED_CHILD_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const value = {
    currentUserRole,
    activeViewMode,
    isChildMode: activeViewMode === "child_mode" && !!selectedChildProfile,
    isParentMode: activeViewMode !== "child_mode",
    selectedChildProfile,
    hasParentPin,
    saveParentPin,
    openParentPinSetup,
    enterChildMode,
    returnToParentMode,
    updateSelectedChildProfile,
  };

  return (
    <ViewModeContext.Provider value={value}>
      {children}
      <ParentGateModal
        open={gateState.open}
        mode={gateState.mode}
        parentEmail={user?.email || ""}
        hasPin={hasParentPin}
        onClose={() => setGateState((prev) => ({ ...prev, open: false, pendingChild: null, pendingChildToken: null }))}
        onVerifyPin={handleVerifyPin}
        onVerifyRecovery={handleVerifyRecovery}
        onSaveNewPin={handleSaveNewPin}
      />
    </ViewModeContext.Provider>
  );
};

export const useViewMode = () => {
  const ctx = useContext(ViewModeContext);
  if (!ctx) throw new Error("useViewMode must be used within ViewModeProvider");
  return ctx;
};