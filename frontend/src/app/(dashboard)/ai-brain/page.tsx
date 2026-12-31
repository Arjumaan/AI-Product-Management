"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Brain,
  CheckCircle2,
  Send,
  Users,
  Rocket,
  LineChart,
  Layers,
  ShieldCheck,
} from "lucide-react";
import { aiBrainApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicInput } from "@/components/ui/NeumorphicInput";
import { NeumorphicBadge } from "@/components/ui/NeumorphicBadge";

const DEMO_PRESETS = [
  {
    label: "FinTech PayFlow AI",
    name: "PayFlow AI Ledger",
    target_market: "B2B FinTech",
    stage: "Discovery",
    description: "Automated payment reconciliation, KYC/AML fraud scoring, and real-time CFO cashflow analytics.",
  },
  {
    label: "HealthCare Triage AI",
    name: "CarePulse Clinical AI",
    target_market: "HealthTech",
    stage: "Ideation",
    description: "HIPAA-compliant patient intake triage, HL7 FHIR EHR sync, and clinician charting assistant.",
  },
  {
    label: "E-Commerce SmartCart",
    name: "ShopPulse SmartCart",
    target_market: "E-Commerce SaaS",
    stage: "Development",
    description: "1-click AI checkout recovery, SKU inventory demand forecasting, and omnichannel ad attribution.",
  },
];

export default function AiBrainPage() {
  const { role, selectedProductId, setSelectedProductId, refreshProducts, products } = useAuth();
  const canBootstrap = role === "product_manager" || role === "developer" || role === "executive";

  const [form, setForm] = useState({
    name: "",
    description: "",
    stage: "Discovery",
    target_market: "B2B SaaS",
  });
  const [isGenerating, setIsGenerating] = useState(false);
  const [bootstrapResult, setBootstrapResult] = useState<any | null>(null);
  const [taskData, setTaskData] = useState<any | null>(null);
  const [chatPrompt, setChatPrompt] = useState("");
  const [chatMessages, setChatMessages] = useState<{ role: "user" | "ai"; text: string }[]>([
    {
      role: "ai",
      text: "Hello! I am OmniAI Brain. Give me a new product idea above to auto-draft its roadmap, role-assigned tasks, competitors, NLP feedback, and ML forecast — or ask me anything about your active product below.",
    },
  ]);
  const [isAsking, setIsAsking] = useState(false);

  const loadTasks = async (prodId?: string) => {
    try {
      const res = await aiBrainApi.myTasks(prodId || selectedProductId || undefined);
      setTaskData(res);
    } catch (e) {
      console.error("Failed to load AI tasks:", e);
    }
  };

  useEffect(() => {
    loadTasks();
  }, [selectedProductId, role]);

  const handleBootstrap = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setIsGenerating(true);
    try {
      const res = await aiBrainApi.bootstrapProduct(form);
      setBootstrapResult(res);
      await refreshProducts();
      if (res?.product?.id) {
        setSelectedProductId(res.product.id);
        await loadTasks(res.product.id);
      }
      setChatMessages((prev) => [
        ...prev,
        { role: "ai", text: res.ai_message },
      ]);
    } catch (err: any) {
      alert("AI Bootstrap failed: " + err.message);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatPrompt.trim()) return;
    const prompt = chatPrompt.trim();
    setChatPrompt("");
    setChatMessages((prev) => [...prev, { role: "user", text: prompt }]);
    setIsAsking(true);
    try {
      const res = await aiBrainApi.ask(prompt, selectedProductId || undefined);
      setChatMessages((prev) => [...prev, { role: "ai", text: res.answer }]);
    } catch (err: any) {
      setChatMessages((prev) => [...prev, { role: "ai", text: "Error: " + err.message }]);
    } finally {
      setIsAsking(false);
    }
  };

  const activeProduct = products.find((p) => p.id === selectedProductId);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-crimson-light text-crimson">
              Inbuilt AI Engine
            </span>
            {activeProduct && (
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-ocean-light text-ocean">
                Active: {activeProduct.name}
              </span>
            )}
          </div>
          <h2 className="text-2xl font-black text-slate-dark tracking-tight flex items-center gap-2">
            <Brain className="w-6 h-6 text-crimson" />
            OmniAI Product Brain
          </h2>
          <p className="text-xs text-slate-muted">
            Autonomous AI orchestrator that drafts roadmaps, assigns tasks across roles, analyzes competitors, scores NLP feedback, and runs ML forecasts.
          </p>
        </div>
      </div>

      {/* 1. AI Product Architect */}
      <NeumorphicCard variant="convex" className="p-6 border-t-4 border-t-crimson">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="text-sm font-black text-slate-dark flex items-center gap-2">
              <Rocket className="w-4 h-4 text-crimson" />
              Auto-Draft New Active Product Workspace
            </h3>
            <p className="text-xs text-slate-muted">
              Enter a product concept (or pick a demo scenario) and let OmniAI Brain generate the full roadmap, role-assigned tasks, competitors, feedback, and ML forecast.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {DEMO_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() =>
                  setForm({
                    name: preset.name,
                    description: preset.description,
                    stage: preset.stage,
                    target_market: preset.target_market,
                  })
                }
                className="px-2.5 py-1 rounded-xl bg-[#E8EFF6] hover:bg-white text-[11px] font-bold text-ocean shadow-neo-card-sm border border-white transition-all"
              >
                + {preset.label}
              </button>
            ))}
          </div>
        </div>

        {canBootstrap ? (
          <form onSubmit={handleBootstrap} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <NeumorphicInput
                label="Product Name"
                placeholder="e.g. PayFlow AI Ledger"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <NeumorphicInput
                label="Target Market"
                placeholder="e.g. B2B FinTech"
                value={form.target_market}
                onChange={(e) => setForm({ ...form, target_market: e.target.value })}
              />
              <div>
                <label className="text-xs font-bold text-slate-dark block mb-1.5">Lifecycle Stage</label>
                <select
                  value={form.stage}
                  onChange={(e) => setForm({ ...form, stage: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#E8EFF6] shadow-neo-inset text-xs font-bold text-slate-dark outline-none border border-white/60"
                >
                  <option value="Ideation">Ideation</option>
                  <option value="Discovery">Discovery</option>
                  <option value="Development">Development</option>
                  <option value="Launch">Launch</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-dark block mb-1.5">
                Product Vision & Description
              </label>
              <textarea
                placeholder="Describe what the product does, target customers, and key goals..."
                rows={2}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
                className="w-full px-4 py-2.5 rounded-xl bg-[#E8EFF6] shadow-neo-inset text-xs font-medium text-slate-dark outline-none border border-white/60"
              />
            </div>

            <div className="flex items-center justify-between">
              <span className="text-[11px] text-slate-muted">
                Automatically generates 5+ prioritized features, 4-role task assignments, 3 competitors, NLP feedback, and 6-month ML forecast.
              </span>
              <NeumorphicButton type="submit" variant="danger" loading={isGenerating}>
                <Sparkles className="w-4 h-4" />
                {isGenerating ? "Orchestrating AI Workspace..." : "Generate Full Product with AI"}
              </NeumorphicButton>
            </div>
          </form>
        ) : (
          <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 text-xs font-semibold text-amber-800 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            <span>
              Your role (<strong>{role.replace("_", " ")}</strong>) has view & copilot access. Product Managers, Developers, and Executives can auto-draft new product workspaces.
            </span>
          </div>
        )}

        {bootstrapResult && (
          <div className="mt-5 p-4 rounded-2xl bg-white border border-ocean/30 shadow-sm space-y-2">
            <div className="flex items-center gap-2 text-xs font-black text-ocean">
              <CheckCircle2 className="w-4 h-4" />
              <span>{bootstrapResult.ai_message}</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-2.5 rounded-xl bg-[#F0F4F8] text-center">
                <span className="text-[10px] font-bold text-slate-muted block">Tasks & Features</span>
                <span className="text-lg font-black text-crimson">{bootstrapResult.summary.features_generated}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F0F4F8] text-center">
                <span className="text-[10px] font-bold text-slate-muted block">Competitors</span>
                <span className="text-lg font-black text-ocean">{bootstrapResult.summary.competitors_generated}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F0F4F8] text-center">
                <span className="text-[10px] font-bold text-slate-muted block">NLP Feedback</span>
                <span className="text-lg font-black text-slate-dark">{bootstrapResult.summary.feedback_analyzed}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F0F4F8] text-center">
                <span className="text-[10px] font-bold text-slate-muted block">ML Forecast R²</span>
                <span className="text-lg font-black text-emerald-600">{bootstrapResult.forecast_preview?.r2_score}</span>
              </div>
            </div>
          </div>
        )}
      </NeumorphicCard>

      {/* 2. Role-Assigned Tasks & AI Copilot */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: AI-Assigned Tasks */}
        <NeumorphicCard variant="convex" className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-black text-slate-dark flex items-center gap-2">
              <Users className="w-4 h-4 text-ocean" />
              AI-Assigned Tasks ({role.replace("_", " ")})
            </h3>
            <NeumorphicBadge variant="ocean" size="sm">
              {taskData?.my_tasks?.length || 0} Assigned
            </NeumorphicBadge>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {(taskData?.my_tasks || []).map((t: any) => (
              <div key={t.id} className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-slate-dark">{t.title}</span>
                  <span className="text-[10px] font-black text-crimson">{t.ai_priority_score} AI pts</span>
                </div>
                <p className="text-[11px] text-slate-muted line-clamp-2">{t.ai_recommendation_reason || t.description}</p>
                <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] font-bold">
                  <span className="px-2 py-0.5 rounded bg-ocean-light text-ocean">{t.horizon} Horizon</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-dark">{t.status.replace("_", " ")}</span>
                  {t.target_date && <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-muted">Due: {t.target_date}</span>}
                </div>
              </div>
            ))}
            {(!taskData?.my_tasks || taskData.my_tasks.length === 0) && (
              <p className="text-xs text-slate-muted py-6 text-center">
                No tasks assigned to your role for this product yet. Generate a product above to auto-assign tasks!
              </p>
            )}
          </div>
        </NeumorphicCard>

        {/* Right: Inbuilt AI Copilot */}
        <NeumorphicCard variant="convex" className="p-6 flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-black text-slate-dark flex items-center gap-2 mb-3">
              <LineChart className="w-4 h-4 text-crimson" />
              Ask OmniAI Brain Copilot
            </h3>

            <div className="flex flex-wrap gap-1.5 mb-3">
              {[
                "What are my assigned tasks?",
                "Show 6-month revenue forecast & risks",
                "Summarize competitor gaps",
                "Analyze customer NLP sentiment",
              ].map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setChatPrompt(q)}
                  className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-[#E8EFF6] text-slate-dark hover:text-ocean transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 max-h-[260px] overflow-y-auto p-3 rounded-2xl bg-[#E8EFF6] shadow-neo-inset mb-4">
              {chatMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-xl text-xs whitespace-pre-line ${
                    m.role === "user"
                      ? "bg-ocean text-white ml-8 font-semibold"
                      : "bg-white text-slate-dark mr-4 border border-white shadow-sm"
                  }`}
                >
                  {m.text}
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleAsk} className="flex items-center gap-2">
            <input
              type="text"
              value={chatPrompt}
              onChange={(e) => setChatPrompt(e.target.value)}
              placeholder="Ask OmniAI Brain about tasks, forecast, competitors, or sentiment..."
              className="flex-1 px-4 py-2.5 rounded-xl bg-[#E8EFF6] shadow-neo-inset text-xs font-medium text-slate-dark outline-none"
            />
            <NeumorphicButton type="submit" variant="primary" size="sm" loading={isAsking}>
              <Send className="w-3.5 h-3.5" />
              Ask
            </NeumorphicButton>
          </form>
        </NeumorphicCard>
      </div>
    </div>
  );
}
