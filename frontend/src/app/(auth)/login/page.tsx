"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  Lock,
  Mail,
  User as UserIcon,
  Shield,
  Info,
} from "lucide-react";
import { useAuth, UserRole } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicInput } from "@/components/ui/NeumorphicInput";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export default function LoginPage() {
  const router = useRouter();
  const { login, signup } = useAuth();
  const [tab, setTab] = useState<"signin" | "signup">("signin");

  // Sign In State
  const [email, setEmail] = useState("pm@aiproduct.io");
  const [password, setPassword] = useState("password123");
  const [emailError, setEmailError] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  // Sign Up State
  const [signupForm, setSignupForm] = useState({
    full_name: "",
    email: "",
    password: "",
    role: "product_manager" as UserRole,
  });
  const [signupEmailError, setSignupEmailError] = useState<string | null>(null);
  const [signupPasswordError, setSignupPasswordError] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let hasError = false;
    if (!email || !EMAIL_REGEX.test(email.trim())) {
      setEmailError("Enter a proper mail ID (e.g. name@company.com)");
      hasError = true;
    } else {
      setEmailError(null);
    }

    if (!password || password.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      hasError = true;
    } else {
      setPasswordError(null);
    }

    if (hasError) return;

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

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    let hasError = false;
    if (!signupForm.email || !EMAIL_REGEX.test(signupForm.email.trim())) {
      setSignupEmailError("Enter a proper mail ID (e.g. name@company.com)");
      hasError = true;
    } else {
      setSignupEmailError(null);
    }

    if (!signupForm.password || signupForm.password.length < 6) {
      setSignupPasswordError("Password must be at least 6 characters");
      hasError = true;
    } else {
      setSignupPasswordError(null);
    }

    if (hasError) return;

    setLoading(true);
    try {
      await signup(signupForm);
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Failed to create account.");
    } finally {
      setLoading(false);
    }
  };

  const fillDemoAccount = (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword("password123");
    setEmailError(null);
    setPasswordError(null);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="w-full max-w-md"
      >
        {/* Brand Header */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-3xl bg-[#F0F4F8] shadow-neo-button flex items-center justify-center mx-auto mb-3 border border-white/80">
            <Sparkles className="w-8 h-8 text-crimson" />
          </div>
          <h1 className="text-3xl font-black text-slate-dark tracking-tight">
            Omni<span className="text-crimson">AI</span>{" "}
            <span className="text-ocean">Product Suite</span>
          </h1>
          <p className="text-xs text-slate-muted font-medium mt-1">
            Sign in with your role credentials to access your workspace
          </p>
        </div>

        {/* Tab Selection */}
        <div className="flex justify-center mb-6">
          <div className="inline-flex p-1.5 rounded-2xl bg-[#E8EFF6] shadow-neo-inset gap-1">
            <button
              onClick={() => {
                setTab("signin");
                setError(null);
              }}
              className={`px-6 py-2 text-xs font-bold rounded-xl transition-all ${
                tab === "signin"
                  ? "bg-[#F0F4F8] text-crimson shadow-neo-button border border-white/80"
                  : "text-slate-muted hover:text-slate-dark"
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => {
                setTab("signup");
                setError(null);
              }}
              className={`px-6 py-2 text-xs font-bold rounded-xl transition-all ${
                tab === "signup"
                  ? "bg-[#F0F4F8] text-ocean shadow-neo-button border border-white/80"
                  : "text-slate-muted hover:text-slate-dark"
              }`}
            >
              Create Account
            </button>
          </div>
        </div>

        {error && (
          <div className="mb-4 p-3 rounded-xl bg-crimson-light text-crimson text-xs font-semibold border border-crimson/30 text-center">
            {error}
          </div>
        )}

        {/* Standard Sign In Form */}
        {tab === "signin" && (
          <NeumorphicCard variant="convex" className="p-7">
            <form onSubmit={handleSignIn} className="space-y-4" noValidate>
              <div>
                <h2 className="text-sm font-bold text-slate-dark uppercase tracking-wider mb-1">
                  Account Sign In
                </h2>
                <p className="text-[11px] text-slate-muted mb-3">
                  Enter your email and password to open your dashboard.
                </p>
              </div>

              <NeumorphicInput
                type="email"
                label="Email Address"
                placeholder="name@company.com"
                value={email}
                error={emailError || undefined}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (emailError) setEmailError(null);
                }}
                required
              />

              <NeumorphicInput
                type="password"
                label="Password"
                placeholder="••••••••"
                value={password}
                error={passwordError || undefined}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (passwordError) setPasswordError(null);
                }}
                required
              />

              <NeumorphicButton
                type="submit"
                variant="danger"
                size="lg"
                className="w-full mt-2"
                disabled={loading}
              >
                {loading ? "Authenticating..." : "Sign In to Workspace"}
                <ArrowRight className="w-4 h-4" />
              </NeumorphicButton>

              {/* Demo Accounts Quick-Select Chips */}
              <div className="pt-4 border-t border-slate-200/60">
                <div className="flex items-center gap-1.5 mb-2 text-slate-muted">
                  <Info className="w-3.5 h-3.5 text-ocean" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    Quick Demo Credentials
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[10px]">
                  <button
                    type="button"
                    onClick={() => fillDemoAccount("pm@aiproduct.io")}
                    className="p-1.5 rounded-lg bg-[#E8EFF6] hover:bg-white text-slate-dark font-medium border border-transparent hover:border-slate-300 transition-all text-left"
                  >
                    <span className="font-bold block text-crimson">Sarah (PM)</span>
                    pm@aiproduct.io
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemoAccount("dev@aiproduct.io")}
                    className="p-1.5 rounded-lg bg-[#E8EFF6] hover:bg-white text-slate-dark font-medium border border-transparent hover:border-slate-300 transition-all text-left"
                  >
                    <span className="font-bold block text-ocean">Alex (Developer)</span>
                    dev@aiproduct.io
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemoAccount("marketer@aiproduct.io")}
                    className="p-1.5 rounded-lg bg-[#E8EFF6] hover:bg-white text-slate-dark font-medium border border-transparent hover:border-slate-300 transition-all text-left"
                  >
                    <span className="font-bold block text-crimson">Elena (Marketer)</span>
                    marketer@aiproduct.io
                  </button>
                  <button
                    type="button"
                    onClick={() => fillDemoAccount("exec@aiproduct.io")}
                    className="p-1.5 rounded-lg bg-[#E8EFF6] hover:bg-white text-slate-dark font-medium border border-transparent hover:border-slate-300 transition-all text-left"
                  >
                    <span className="font-bold block text-ocean">Marcus (Executive)</span>
                    exec@aiproduct.io
                  </button>
                </div>
              </div>
            </form>
          </NeumorphicCard>
        )}

        {/* Create Account Form */}
        {tab === "signup" && (
          <NeumorphicCard variant="convex" className="p-7">
            <form onSubmit={handleSignUp} className="space-y-4" noValidate>
              <div>
                <h2 className="text-sm font-bold text-slate-dark uppercase tracking-wider mb-1">
                  Create New Account
                </h2>
                <p className="text-[11px] text-slate-muted mb-3">
                  Register with your company role to get started.
                </p>
              </div>

              <NeumorphicInput
                label="Full Name"
                placeholder="e.g. Rachel Adams"
                value={signupForm.full_name}
                onChange={(e) => setSignupForm({ ...signupForm, full_name: e.target.value })}
                required
              />

              <NeumorphicInput
                type="email"
                label="Work Email"
                placeholder="rachel@company.com"
                value={signupForm.email}
                error={signupEmailError || undefined}
                onChange={(e) => {
                  setSignupForm({ ...signupForm, email: e.target.value });
                  if (signupEmailError) setSignupEmailError(null);
                }}
                required
              />

              <NeumorphicInput
                type="password"
                label="Password (min 6 characters)"
                placeholder="••••••••"
                value={signupForm.password}
                error={signupPasswordError || undefined}
                onChange={(e) => {
                  setSignupForm({ ...signupForm, password: e.target.value });
                  if (signupPasswordError) setSignupPasswordError(null);
                }}
                required
              />

              <div>
                <label className="block text-xs font-semibold text-slate-muted mb-1.5 uppercase tracking-wide">
                  Select Role
                </label>
                <div className="p-1 rounded-xl bg-[#E8EFF6] shadow-neo-inset border border-white/60">
                  <select
                    value={signupForm.role}
                    onChange={(e) => setSignupForm({ ...signupForm, role: e.target.value as UserRole })}
                    className="w-full bg-transparent text-xs font-bold text-slate-dark outline-none p-1.5 cursor-pointer"
                  >
                    <option value="product_manager">💼 Product Manager</option>
                    <option value="developer">💻 Developer / Engineer</option>
                    <option value="marketer">📈 Marketer / Growth</option>
                    <option value="executive">👑 Executive / Leadership</option>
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
                {loading ? "Creating Account..." : "Create Account & Sign In"}
                <ArrowRight className="w-4 h-4" />
              </NeumorphicButton>
            </form>
          </NeumorphicCard>
        )}
      </motion.div>
    </div>
  );
}
