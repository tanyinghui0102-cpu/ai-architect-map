import { Suspense } from "react";
import { AppShell } from "@/components/layout/app-shell";
import { LinearBackground } from "@/components/ui/linear-background";
import { LoginForm } from "./login-form";

export default function LoginPage() {
  return (
    <>
      <LinearBackground />
      <AppShell activeNav="profile" layout="focused">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold text-white">登录账号</h1>
          <p className="mt-2 text-sm text-[var(--muted)]">架构师与需求方共用登录入口</p>
        </div>
        <Suspense fallback={<p className="text-center text-[var(--muted)]">加载中...</p>}>
          <LoginForm />
        </Suspense>
      </AppShell>
    </>
  );
}
