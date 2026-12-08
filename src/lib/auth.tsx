"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, API_BASE, type Resource } from "./api";
import type { User } from "./types";

type AuthStatus = "loading" | "authenticated" | "guest";

type RegisterInput = {
  name: string;
  email: string;
  phone: string;
  password: string;
  password_confirmation: string;
  accept_terms: boolean;
  adult_declaration: boolean;
};

/** Password step result: either signed in, or a second (MFA) step is needed. */
export type LoginResult = { kind: "signed_in"; user: User } | { kind: "mfa_required" };

export type MfaAnswer = { code: string } | { recovery_code: string };

type AuthContextValue = {
  user: User | null;
  status: AuthStatus;
  login: (email: string, password: string, remember?: boolean) => Promise<LoginResult>;
  completeMfa: (answer: MfaAnswer) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  refresh: () => Promise<User | null>;
  setUser: (user: User) => void;
};

const AuthContext = createContext<AuthContextValue | null>(null);

/**
 * Holds the logged-in user for the UI. This is a UX convenience only:
 * every permission is enforced again by the Laravel API.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUserState] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");

  const setUser = useCallback((u: User | null) => {
    setUserState(u);
    setStatus(u ? "authenticated" : "guest");
  }, []);

  const refresh = useCallback(async () => {
    try {
      const res = await api<Resource<User>>(`${API_BASE}/auth/me`);
      setUser(res.data);
      return res.data;
    } catch {
      // 401 (guest), 403 (suspended) or network failure: treat as logged out.
      setUser(null);
      return null;
    }
  }, [setUser]);

  // Load the session once on mount (state is set in the promise callback, not synchronously).
  useEffect(() => {
    let cancelled = false;
    api<Resource<User>>(`${API_BASE}/auth/me`)
      .then((res) => !cancelled && setUser(res.data))
      .catch(() => !cancelled && setUser(null));
    return () => {
      cancelled = true;
    };
  }, [setUser]);

  const login = useCallback(
    async (email: string, password: string, remember = false): Promise<LoginResult> => {
      const res = await api<Resource<User | { mfa_required: true }>>(`${API_BASE}/auth/login`, {
        method: "POST",
        body: { email, password, remember },
      });
      if ("mfa_required" in res.data) return { kind: "mfa_required" };
      setUser(res.data);
      return { kind: "signed_in", user: res.data };
    },
    [setUser],
  );

  const completeMfa = useCallback(
    async (answer: MfaAnswer) => {
      const res = await api<Resource<User>>(`${API_BASE}/auth/mfa/challenge`, { method: "POST", body: answer });
      setUser(res.data);
      return res.data;
    },
    [setUser],
  );

  const register = useCallback(
    async (input: RegisterInput) => {
      const res = await api<Resource<User>>(`${API_BASE}/auth/register`, { method: "POST", body: input });
      setUser(res.data);
      return res.data;
    },
    [setUser],
  );

  const logout = useCallback(async () => {
    try {
      await api(`${API_BASE}/auth/logout`, { method: "POST" });
    } finally {
      setUser(null);
    }
  }, [setUser]);

  const value = useMemo(
    () => ({ user, status, login, completeMfa, register, logout, refresh, setUser: (u: User) => setUser(u) }),
    [user, status, login, completeMfa, register, logout, refresh, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}
