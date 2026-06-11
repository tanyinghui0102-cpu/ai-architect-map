"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { Member } from "@/types/member";
import type { AuthUser } from "@/types/user";

interface AuthState {
  user: AuthUser | null;
  member: Member | null;
  loading: boolean;
}

interface AuthContextValue extends AuthState {
  refresh: () => Promise<void>;
  setSession: (payload: { user: AuthUser; member?: Member | null }) => void;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    member: null,
    loading: true,
  });

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", {
        cache: "no-store",
        credentials: "include",
      });
      const data = await res.json();
      setState({
        user: data.user ?? null,
        member: data.member ?? null,
        loading: false,
      });
    } catch {
      setState({ user: null, member: null, loading: false });
    }
  }, []);

  const setSession = useCallback(
    (payload: { user: AuthUser; member?: Member | null }) => {
      setState({
        user: payload.user,
        member: payload.member ?? null,
        loading: false,
      });
    },
    [],
  );

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST", credentials: "include" });
    setState({ user: null, member: null, loading: false });
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      ...state,
      refresh,
      setSession,
      logout,
    }),
    [state, refresh, setSession, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthContext() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
