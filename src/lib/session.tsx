"use client";

import { createContext, useCallback, useContext, useMemo } from "react";
import { useRouter } from "next/navigation";
import { authClient, type AuthUser } from "./auth-client";
import { clearToken } from "./api";

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue>({
  user: null,
  isLoading: true,
  refresh: async () => {},
  signOut: async () => {},
});

/**
 * Session context for the navbar, route guards and dashboards.
 * Backed by the BetterAuth session cookie, so a hard refresh on a private
 * route keeps the user signed in.
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data, isPending, refetch } = authClient.useSession();

  const user = (data?.user as AuthUser | undefined) ?? null;

  const refresh = useCallback(async () => {
    try {
      await refetch();
    } catch {
      /* session unavailable */
    }
  }, [refetch]);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      clearToken();
      router.push("/");
      router.refresh();
    }
  }, [router]);

  const value = useMemo(
    () => ({ user, isLoading: isPending, refresh, signOut }),
    [user, isPending, refresh, signOut]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
