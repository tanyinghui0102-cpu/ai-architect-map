"use client";

import { AuthProvider } from "@/components/auth/auth-provider";

export function AuthRoot({ children }: { children: React.ReactNode }) {
  return <AuthProvider>{children}</AuthProvider>;
}
