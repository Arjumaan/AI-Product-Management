"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, Lock, Mail, ArrowRight, ShieldCheck } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicInput } from "@/components/ui/NeumorphicInput";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [email, setEmail] = useState("pm@aiproduct.io");
  const [password, setPassword] = useState("password123");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Login failed. Please verify credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleDemoLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("password123");
    setError(null);
    setLoading(true);
    try {
      await login(demoEmail, "password123");
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Login failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Brand Icon Header */}
        <div className="text-center mb-8">
          <div className="w-14 h-14 rounded-3xl bg-[#F0F4F8] shadow-neo-button flex items-center justify-center mx-auto mb-3 border border-white/80">
            <Sparkles className="w-7 h-7 text-ocean" />
          </div>
          <h1 className="text-2xl font-black text-slate-dark tracking-tight">
            Omni<span className="text-ocean">AI</span> Product Suite
          </h1>
          <p className="text-xs text-slate-muted font-medium mt-1">
            Enterprise Product Management & Predictive Intelligence
          </p>
        </div>

        {/* Neomorphic Login Card */}
        <NeumorphicCard variant="convex" className="p-8">
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-sm font-bold text-slate-dark uppercase tracking-wider mb-2">
              Sign In to Your Workspace
            </h2>

            {error && (
              <div className="p-3 rounded-xl bg-crimson-light text-crimson text-xs font-semibold border border-crimson/30">
                {error}
              </div>
            )}

            <NeumorphicInput
              type="email"
              label="Work Email"
              placeholder="name@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            <NeumorphicInput
              type="password"
              label="Password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            <NeumorphicButton
              type="submit"
              variant="primary"
              size="lg"
              className="w-full mt-2"
              disabled={loading}
            >
              {loading ? "Authenticating..." : "Sign In"}
              <ArrowRight className="w-4 h-4" />
            </NeumorphicButton>
          </form>

          {/* Quick Demo Personas */}
          <div className="mt-6 pt-6 border-t border-slate-200/60">
            <span className="text-[10px] uppercase font-bold text-slate-muted tracking-wider block mb-2 text-center">
              1-Click Instant Demo Personas
            </span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => handleDemoLogin("pm@aiproduct.io")}
                className="p-2 rounded-xl bg-[#E8EFF6] text-[11px] font-bold text-slate-dark hover:text-ocean shadow-neo-card-sm border border-white/60 transition-all text-left"
              >
                💼 Product Manager
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin("dev@aiproduct.io")}
                className="p-2 rounded-xl bg-[#E8EFF6] text-[11px] font-bold text-slate-dark hover:text-ocean shadow-neo-card-sm border border-white/60 transition-all text-left"
              >
                💻 Tech Lead / Dev
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin("marketer@aiproduct.io")}
                className="p-2 rounded-xl bg-[#E8EFF6] text-[11px] font-bold text-slate-dark hover:text-ocean shadow-neo-card-sm border border-white/60 transition-all text-left"
              >
                📈 Marketing Lead
              </button>
              <button
                type="button"
                onClick={() => handleDemoLogin("exec@aiproduct.io")}
                className="p-2 rounded-xl bg-[#E8EFF6] text-[11px] font-bold text-slate-dark hover:text-ocean shadow-neo-card-sm border border-white/60 transition-all text-left"
              >
                👑 Executive (CEO)
              </button>
            </div>
          </div>

          <div className="mt-6 text-center text-xs text-slate-muted">
            Don't have an account?{" "}
            <Link href="/signup" className="text-ocean font-bold hover:underline">
              Create Account
            </Link>{" "}
            •{" "}
            <Link href="/verify" className="text-ocean font-bold hover:underline">
              Verify Email
            </Link>
          </div>
        </NeumorphicCard>
      </div>
    </div>
  );
}
