import React, { createContext, useState, useContext, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { appParams } from '@/lib/app-params';
import { createAxiosClient } from '@base44/sdk/dist/utils/axios-client';
import {
  setChildSessionToken,
  getChildSessionToken,
  clearChildSessionToken,
} from '@/lib/childSessionToken';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoadingAuth, setIsLoadingAuth] = useState(true);
  const [isLoadingPublicSettings, setIsLoadingPublicSettings] = useState(true);
  const [authError, setAuthError] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [appPublicSettings, setAppPublicSettings] = useState(null);

  useEffect(() => {
    checkAppState();
  }, []);

  const checkAppState = async () => {
    try {
      setIsLoadingPublicSettings(true);
      setAuthError(null);

      let publicSettings = null;
      if (appParams.appId) {
        try {
          const appClient = createAxiosClient({
            baseURL: `/api/apps/public`,
            headers: {
              'X-App-Id': appParams.appId
            },
            token: appParams.token,
            interceptResponses: true
          });
          publicSettings = await appClient.get(`/prod/public-settings/by-id/${appParams.appId}`);
        } catch (appError) {
          console.warn('Public settings unavailable or non-critical error:', appError);
          if (appError.status === 403 && appError.data?.extra_data?.reason) {
            const reason = appError.data.extra_data.reason;
            if (reason === 'auth_required') {
              setAuthError({ type: 'auth_required', message: 'Authentication required' });
              setIsLoadingPublicSettings(false);
              setIsLoadingAuth(false);
              return;
            } else if (reason === 'user_not_registered') {
              setAuthError({ type: 'user_not_registered', message: 'User not registered for this app' });
              setIsLoadingPublicSettings(false);
              setIsLoadingAuth(false);
              return;
            }
          }
        }
      }
      setAppPublicSettings(publicSettings);

      if (appParams.token || getChildSessionToken()) {
        await checkUserAuth();
      } else {
        // Attempt server-side session verification via Base44 cookie/session if present
        await checkUserAuth();
      }
      setIsLoadingPublicSettings(false);
    } catch (error) {
      console.warn('Non-blocking error in checkAppState:', error);
      setIsLoadingPublicSettings(false);
      setIsLoadingAuth(false);
      setAuthChecked(true);
    }
  };

  const checkUserAuth = async () => {
    try {
      setIsLoadingAuth(true);

      // 1. Primary authentication: Always verify against Base44 auth server
      try {
        const currentUser = await base44.auth.me();
        if (currentUser && currentUser.id) {
          setUser(currentUser);
          setIsAuthenticated(true);
          setIsLoadingAuth(false);
          setAuthChecked(true);
          return;
        }
      } catch (meError) {
        console.warn('base44.auth.me() check failed:', meError);
      }

      // 2. Child PIN session held in memory (verified via signed server token, student role only)
      const childToken = getChildSessionToken();
      if (childToken && user && user.id && user.app_role === 'student' && !user.is_admin) {
        setIsAuthenticated(true);
        setIsLoadingAuth(false);
        setAuthChecked(true);
        return;
      }

      // Never trust arbitrary localStorage objects for admin/parent/teacher sessions
      setUser(null);
      setIsAuthenticated(false);
      setIsLoadingAuth(false);
      setAuthChecked(true);
    } catch (error) {
      console.error('User auth check failed:', error);
      setUser(null);
      setIsLoadingAuth(false);
      setIsAuthenticated(false);
      setAuthChecked(true);

      if (error.status === 401 || error.status === 403) {
        setAuthError({
          type: 'auth_required',
          message: 'Authentication required'
        });
      }
    }
  };

  /**
   * Establishes an authenticated child session in React/JS memory using a server-signed token.
   */
  const loginAsChild = (studentUser, sessionToken) => {
    if (!studentUser?.id || !sessionToken) {
      throw new Error('Sesi murid yang sah diperlukan.');
    }
    const safeStudent = {
      ...studentUser,
      role: 'student',
      app_role: 'student',
      is_admin: false,
    };
    setChildSessionToken(sessionToken);
    localStorage.setItem('active_student_id', safeStudent.id);
    localStorage.setItem('active_student_name', safeStudent.nickname || safeStudent.full_name || 'Pelajar');

    setUser(safeStudent);
    setIsAuthenticated(true);
    setIsLoadingAuth(false);
    setAuthChecked(true);
    return safeStudent;
  };

  /**
   * Local development preview helper ONLY — disabled in production builds.
   */
  const loginAsDemo = (demoRole = 'parent') => {
    if (!import.meta.env.DEV) {
      throw new Error('Mod demo hanya tersedia dalam persekitaran pembangunan.');
    }

    let demoUser;
    if (demoRole === 'admin') {
      demoUser = {
        id: "demo_admin_user_2026",
        email: "admin@studyquest.edu.my",
        full_name: "Pentadbir StudyQuest (Demo)",
        nickname: "Admin",
        role: "admin",
        app_role: "admin",
        is_admin: true,
        profile_completed: true,
      };
    } else if (demoRole === 'student') {
      demoUser = {
        id: "demo_student_user_2026",
        email: "student@studyquest.edu.my",
        username: "corry_1234",
        student_id: "SQ-8F3K92",
        full_name: "Corry Pelajar Demo",
        nickname: "Corry",
        role: "student",
        app_role: "student",
        is_admin: false,
        profile_completed: true,
      };
    } else {
      demoUser = {
        id: "demo_parent_user_2026",
        email: "ibu.bapa@studyquest.edu.my",
        full_name: "Ibu Bapa Demo",
        nickname: "Ibu Bapa",
        role: "parent",
        app_role: "parent",
        is_admin: false,
        profile_completed: true,
      };
    }

    if (demoRole === 'student') {
      localStorage.setItem("active_student_id", demoUser.id);
      localStorage.setItem("active_student_name", demoUser.nickname);
    }

    setUser(demoUser);
    setIsAuthenticated(true);
    setIsLoadingAuth(false);
    setAuthChecked(true);
    return demoUser;
  };

  const syncActiveStudentAvatar = (studentId, fields) => {
    if (!getChildSessionToken() || !studentId) return;
    setUser(current => {
      if (current?.id !== studentId || current.app_role !== "student" || current.is_admin) return current;
      const updated = {};
      for (const key of ["selected_avatar", "avatar_emoji", "profile_picture_url"]) {
        if (Object.hasOwn(fields, key) && (typeof fields[key] === "string" || fields[key] === null)) {
          updated[key] = key === "profile_picture_url" && !/^css-avatar:[a-z0-9_]{1,24}$/.test(fields[key] || "") ? null : fields[key];
        }
      }
      return {...current,...updated};
    });
  };

  const logout = (shouldRedirect = true) => {
    clearChildSessionToken();
    localStorage.removeItem('studyquest_session');
    localStorage.removeItem('studyquest_user');
    localStorage.removeItem('studyquest_view_mode');
    localStorage.removeItem('studyquest_selected_child');
    localStorage.removeItem('active_child_session');
    localStorage.removeItem('selected_child_id');
    localStorage.removeItem('active_student_id');
    localStorage.removeItem('active_student_name');
    localStorage.removeItem('active_child');

    setUser(null);
    setIsAuthenticated(false);

    if (shouldRedirect) {
      try {
        base44.auth.logout(window.location.href);
      } catch {
        window.location.href = "/login";
      }
    } else {
      try {
        base44.auth.logout();
      } catch {
        setUser(null);
      }
    }
  };

  const navigateToLogin = () => {
    try {
      base44.auth.redirectToLogin(window.location.href);
    } catch {
      window.location.href = "/login";
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      isAuthenticated,
      isLoadingAuth,
      isLoadingPublicSettings,
      authError,
      appPublicSettings,
      authChecked,
      logout,
      navigateToLogin,
      checkUserAuth,
      checkAppState,
      loginAsChild,
      syncActiveStudentAvatar,
      loginAsDemo
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};