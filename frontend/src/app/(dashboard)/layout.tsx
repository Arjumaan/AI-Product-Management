"use client";

import React, { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { useAuth, UserRole } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";

const ROLE_ALLOWED_ROUTES: Record<UserRole, string[]> = {
  product_manager: ["/dashboard", "/ai-brain", "/products", "/roadmap", "/feedback", "/market", "/analytics", "/settings"],
  developer: ["/dashboard", "/ai-brain", "/products", "/roadmap", "/feedback", "/analytics", "/settings"],
  marketer: ["/dashboard", "/ai-brain", "/products", "/roadmap", "/feedback", "/market", "/analytics"],
  executive: ["/dashboard", "/ai-brain", "/products", "/roadmap", "/feedback", "/analytics"],
};

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { isAuthenticated, loading, role } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !isAuthenticated) {
      router.replace("/login");
    }
  }, [loading, isAuthenticated, router]);

  if (loading || !isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center">
        <div className="p-6 rounded-2xl bg-[#F0F4F8] shadow-neo-flat flex items-center gap-3 border border-white/80">
          <div className="w-5 h-5 rounded-full border-2 border-crimson border-t-transparent animate-spin" />
          <span className="text-xs font-bold text-slate-dark">Verifying RBAC session...</span>
        </div>
      </div>
    );
  }

  const allowedRoutes = ROLE_ALLOWED_ROUTES[role] || [];
  const isAuthorized = allowedRoutes.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  return (
    <div className="flex min-h-screen bg-[#F0F4F8]">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Header />
        <main className="flex-1 p-8 overflow-y-auto">
          {isAuthorized ? (
            children
          ) : (
            <div className="max-w-lg mx-auto mt-16">
              <NeumorphicCard variant="convex" className="p-8 text-center border-t-4 border-t-crimson">
                <div className="w-14 h-14 rounded-2xl bg-crimson-light text-crimson flex items-center justify-center mx-auto mb-4">
                  <ShieldAlert className="w-7 h-7" />
                </div>
                <h2 className="text-xl font-black text-slate-dark mb-2">
                  403 — Access Restricted
                </h2>
                <p className="text-xs text-slate-muted mb-6 leading-relaxed">
                  Your authenticated role (<strong>{role.replace("_", " ")}</strong>) does not have permission to access{" "}
                  <code className="px-1.5 py-0.5 rounded bg-slate-200 text-slate-dark">{pathname}</code>.
                  To access this module, sign out and log in with an authorized role.
                </p>
                <NeumorphicButton variant="primary" onClick={() => router.push("/dashboard")}>
                  <ArrowLeft className="w-4 h-4" />
                  Return to My Dashboard
                </NeumorphicButton>
              </NeumorphicCard>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
