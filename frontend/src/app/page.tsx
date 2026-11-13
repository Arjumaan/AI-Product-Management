"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/dashboard");
  }, [router]);

  return (
    <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center">
      <div className="p-8 rounded-3xl bg-[#F0F4F8] shadow-neo-flat flex items-center gap-3">
        <div className="w-5 h-5 rounded-full border-2 border-ocean border-t-transparent animate-spin" />
        <span className="text-xs font-bold text-slate-dark tracking-wide">
          Loading OmniAI Product Suite...
        </span>
      </div>
    </div>
  );
}
