"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth-context";

export default function RootPage() {
  const router = useRouter();
  const { isAuthenticated, loading } = useAuth();

  useEffect(() => {
    if (!loading) {
      if (isAuthenticated) {
        router.replace("/dashboard");
      } else {
        router.replace("/login");
      }
    }
  }, [isAuthenticated, loading, router]);

  return (
    <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center">
      <div className="p-8 rounded-3xl bg-[#F0F4F8] shadow-neo-flat flex items-center gap-3 border border-white/80">
        <div className="w-5 h-5 rounded-full border-2 border-crimson border-t-transparent animate-spin" />
        <span className="text-xs font-bold text-slate-dark tracking-wide">
          Authenticating Omni<span className="text-crimson">AI</span> Suite...
        </span>
      </div>
    </div>
  );
}
