import { createContext, useState, useEffect, useCallback } from "react";
import { authAPI, collectionsAPI } from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("findmyai_user");
      return savedUser ? JSON.parse(savedUser) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem("findmyai_token") || null;
  });

  const [loading, setLoading] = useState(true);
  const [pendingSaveTool, setPendingSaveTool] = useState(null);
  const [savedToolIds, setSavedToolIds] = useState([]);

  const logout = useCallback(() => {
    localStorage.removeItem("findmyai_token");
    localStorage.removeItem("findmyai_user");
    setToken(null);
    setUser(null);
    setPendingSaveTool(null);
    setSavedToolIds([]);
  }, []);

  const refreshSavedTools = useCallback(async () => {
    if (!localStorage.getItem("findmyai_token")) {
      setSavedToolIds([]);
      return;
    }

    try {
      const res = await collectionsAPI.getCollections();
      const ids = new Set();
      (res.data || []).forEach((col) => {
        (col.tools || []).forEach((t) => {
          const id = typeof t === "object" ? t?._id : t;
          if (id) ids.add(id.toString());
        });
      });
      setSavedToolIds([...ids]);
    } catch {
      // Ignore collection fetch errors during auth teardown
    }
  }, []);

  // Verify and hydrate user session from token
  const checkAuth = useCallback(async () => {
    const storedToken = localStorage.getItem("findmyai_token");
    if (!storedToken) {
      setUser(null);
      setToken(null);
      setSavedToolIds([]);
      setLoading(false);
      return;
    }

    try {
      const data = await authAPI.getMe();
      if (data?.success && data?.user) {
        setUser(data.user);
        setToken(storedToken);
        localStorage.setItem("findmyai_user", JSON.stringify(data.user));
        await refreshSavedTools();
      } else {
        logout();
      }
    } catch {
      logout();
    } finally {
      setLoading(false);
    }
  }, [logout, refreshSavedTools]);

  useEffect(() => {
    checkAuth();

    // Handle 401 emitted from Axios interceptor
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => {
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
    };
  }, [checkAuth, logout]);

  const login = async (email, password) => {
    const data = await authAPI.login({ email, password });
    if (data?.token && data?.user) {
      localStorage.setItem("findmyai_token", data.token);
      localStorage.setItem("findmyai_user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      await refreshSavedTools();
      return data;
    }
    throw new Error(data?.message || "Login failed");
  };

  const register = async (name, email, password) => {
    const data = await authAPI.register({ name, email, password });
    if (data?.token && data?.user) {
      localStorage.setItem("findmyai_token", data.token);
      localStorage.setItem("findmyai_user", JSON.stringify(data.user));
      setToken(data.token);
      setUser(data.user);
      await refreshSavedTools();
      return data;
    }
    return data;
  };

  const value = {
    user,
    token,
    isAuthenticated: !!token && !!user,
    loading,
    login,
    register,
    logout,
    checkAuth,
    pendingSaveTool,
    setPendingSaveTool,
    savedToolIds,
    refreshSavedTools,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export { useAuth } from "./useAuth";
export default AuthContext;
