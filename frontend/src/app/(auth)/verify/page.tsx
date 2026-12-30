"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MailCheck, ArrowRight, CheckCircle2, Sparkles } from "lucide-react";
import { authApi } from "@/lib/api";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicInput } from "@/components/ui/NeumorphicInput";

export default function VerifyEmailPage() {
  const router = useRouter();
  const [token, setToken] = useState("verify-test-token-7788");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleVerify = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setMessage(null);
    setLoading(true);
    try {
      const res = await authApi.verifyEmail(token);
      setMessage(res.message);
      setTimeout(() => {
        router.push("/login");
      }, 2000);
    } catch (err: any) {
      setError(err.message || "Invalid verification token.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-3xl bg-[#F0F4F8] shadow-neo-button flex items-center justify-center mx-auto mb-3 border border-white/80">
            <MailCheck className="w-8 h-8 text-crimson" />
          </div>
          <h1 className="text-2xl font-black text-slate-dark tracking-tight">
            Email Verification
          </h1>
          <p className="text-xs text-slate-muted font-medium mt-1">
            Validate cryptographic token to activate RBAC workspace access
          </p>
        </div>

        <NeumorphicCard variant="convex" className="p-8">
          <form onSubmit={handleVerify} className="space-y-4">
            <h2 className="text-sm font-bold text-slate-dark uppercase tracking-wider mb-2">
              Enter Verification Token
            </h2>

            {message && (
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 text-xs font-semibold border border-emerald-300 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>{message} Redirecting to Sign In...</span>
              </div>
            )}

            {error && (
              <div className="p-3 rounded-xl bg-crimson-light text-crimson text-xs font-semibold border border-crimson/30">
                {error}
              </div>
            )}

            <NeumorphicInput
              label="Verification Code / Token"
              placeholder="e.g. verify-test-token-7788"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
            />

            <NeumorphicButton
              type="submit"
              variant="danger"
              size="lg"
              className="w-full mt-2"
              disabled={loading}
            >
              {loading ? "Validating Token..." : "Confirm & Activate Profile"}
              <ArrowRight className="w-4 h-4" />
            </NeumorphicButton>
          </form>

          <div className="mt-6 text-center text-xs text-slate-muted">
            Already verified?{" "}
            <Link href="/login" className="text-crimson font-bold hover:underline">
              Sign In to Account
            </Link>
          </div>
        </NeumorphicCard>
      </div>
    </div>
  );
}
