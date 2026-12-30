"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import { useAuth, UserRole } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicInput } from "@/components/ui/NeumorphicInput";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export default function SignupPage() {
  const router = useRouter();
  const { signup } = useAuth();
  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "product_manager" as UserRole,
  });
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let hasError = false;
    if (!form.email || !EMAIL_REGEX.test(form.email.trim())) {
      setEmailError("Enter a proper mail ID (e.g. name@company.com)");
      hasError = true;
    } else {
      setEmailError(null);
    }

    if (!form.password || form.password.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      hasError = true;
    } else {
      setPasswordError(null);
    }

    if (hasError) return;

    setLoading(true);
    try {
      await signup(form);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to create account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-3xl bg-[#F0F4F8] shadow-neo-button flex items-center justify-center mx-auto mb-3 border border-white/80">
            <Sparkles className="w-8 h-8 text-crimson" />
          </div>
          <h1 className="text-2xl font-black text-slate-dark tracking-tight">
            Join Omni<span className="text-crimson">AI</span>
          </h1>
          <p className="text-xs text-slate-muted font-medium mt-1">
            Build smarter products with AI prioritization and predictive analytics
          </p>
        </div>

        <NeumorphicCard variant="convex" className="p-8">
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            <h2 className="text-sm font-bold text-slate-dark uppercase tracking-wider mb-2">
              Create Your Account
            </h2>

            {error && (
              <div className="p-3 rounded-xl bg-crimson-light text-crimson text-xs font-semibold border border-crimson/30">
                {error}
              </div>
            )}

            <NeumorphicInput
              label="Full Name"
              placeholder="e.g. Jordan Reed"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              required
            />

            <NeumorphicInput
              type="email"
              label="Work Email"
              placeholder="jordan@company.com"
              value={form.email}
              error={emailError || undefined}
              onChange={(e) => {
                setForm({ ...form, email: e.target.value });
                if (emailError) setEmailError(null);
              }}
              required
            />

            <NeumorphicInput
              type="password"
              label="Password (min 6 chars)"
              placeholder="••••••••"
              value={form.password}
              error={passwordError || undefined}
              onChange={(e) => {
                setForm({ ...form, password: e.target.value });
                if (passwordError) setPasswordError(null);
              }}
              required
            />

            <div>
              <label className="block text-xs font-semibold text-slate-muted mb-2 uppercase tracking-wide">
                Select Your Role (RBAC)
              </label>
              <div className="p-1 rounded-xl bg-[#E8EFF6] shadow-neo-inset border border-white/60">
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value as UserRole })}
                  className="w-full bg-transparent text-xs font-semibold text-slate-dark outline-none p-1.5 cursor-pointer"
                >
                  <option value="product_manager">💼 Product Manager (Full Control)</option>
                  <option value="developer">💻 Tech Lead / Developer (Sprint Workbench)</option>
                  <option value="marketer">📈 Marketer (Feedback & SWOT Intelligence)</option>
                  <option value="executive">👑 Executive (Global Analytics & Forecasts)</option>
                </select>
              </div>
            </div>

            <NeumorphicButton
              type="submit"
              variant="danger"
              size="lg"
              className="w-full mt-2"
              disabled={loading}
            >
              {loading ? "Creating Profile..." : "Sign Up & Launch"}
              <ArrowRight className="w-4 h-4" />
            </NeumorphicButton>
          </form>

          <div className="mt-6 text-center text-xs text-slate-muted">
            Already have an account?{" "}
            <Link href="/login" className="text-crimson font-bold hover:underline">
              Sign In
            </Link>
          </div>
        </NeumorphicCard>
      </div>
    </div>
  );
}
