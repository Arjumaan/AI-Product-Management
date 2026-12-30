"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  TrendingUp,
  Users,
  DollarSign,
  AlertTriangle,
  Sparkles,
  ArrowUpRight,
  Milestone,
  RefreshCw,
  Award,
  Layers,
  Code2,
  CheckCircle2,
  Bug,
  Trello,
  Shield,
  FileText,
  Target,
  Smile,
  Frown,
  Meh,
  ExternalLink,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { analyticsApi, productsApi, featuresApi, feedbackApi, marketApi, trelloApi } from "@/lib/api";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicBadge } from "@/components/ui/NeumorphicBadge";
import { formatCurrency, formatNumber } from "@/lib/utils";

export default function RoleDashboardPage() {
  const { selectedProductId, role, user } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [features, setFeatures] = useState<any[]>([]);
  const [feedbackSummary, setFeedbackSummary] = useState<any>(null);
  const [feedbackList, setFeedbackList] = useState<any[]>([]);
  const [competitors, setCompetitors] = useState<any[]>([]);
  const [swot, setSwot] = useState<any>(null);
  const [forecast, setForecast] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const loadData = async () => {
    setLoading(true);
    try {
      const [sumData, prods, feats, fbSum, fbList, comps, swotData, fc] = await Promise.all([
        analyticsApi.summary(selectedProductId || undefined).catch(() => null),
        productsApi.list().catch(() => []),
        featuresApi.list(selectedProductId || undefined).catch(() => []),
        feedbackApi.summary(selectedProductId || undefined).catch(() => null),
        feedbackApi.list(selectedProductId ? { product_id: selectedProductId } : undefined).catch(() => []),
        marketApi.list(selectedProductId || undefined).catch(() => []),
        marketApi.swot(selectedProductId || undefined).catch(() => null),
        analyticsApi.forecast(selectedProductId || undefined, 6).catch(() => null),
      ]);
      setSummary(sumData);
      setProducts(prods);
      setFeatures(feats);
      setFeedbackSummary(fbSum);
      setFeedbackList(fbList);
      setCompetitors(comps);
      setSwot(swotData);
      setForecast(fc);
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedProductId, role]);

  const handleUpdateFeatureStatus = async (featureId: string, newStatus: string) => {
    try {
      await featuresApi.update(featureId, { status: newStatus });
      await loadData();
    } catch (err) {
      alert("Error updating status: " + err);
    }
  };

  // Filter bug/performance items for developer triage
  const devBugItems = feedbackList.filter(
    (f) => f.aspect_category === "Bug" || f.aspect_category === "Performance" || f.sentiment_label === "Negative"
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Dynamic Header based on Role */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-black text-slate-dark tracking-tight">
              {role === "developer" && "Developer Dashboard"}
              {role === "marketer" && "Marketing Dashboard"}
              {role === "executive" && "Executive Dashboard"}
              {role === "product_manager" && "Product Manager Dashboard"}
            </h2>
            <NeumorphicBadge variant={role === "developer" || role === "executive" ? "ocean" : "crimson"}>
              {role.toUpperCase().replace("_", " ")}
            </NeumorphicBadge>
          </div>
          <p className="text-xs text-slate-muted">
            {role === "developer" && "Your sprint tasks, Trello cards, code status, and bug reports."}
            {role === "marketer" && "Customer feedback trends, competitor insights, and launch progress."}
            {role === "executive" && "Revenue numbers, 6-month sales forecast, and company performance."}
            {role === "product_manager" && "Manage product stages, feature roadmap, customer feedback, and Trello sync."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {role === "developer" && (
            <Link href="/settings">
              <NeumorphicButton variant="primary" size="md">
                <Trello className="w-4 h-4" />
                Sync with Trello
              </NeumorphicButton>
            </Link>
          )}

          {role === "marketer" && (
            <Link href="/feedback">
              <NeumorphicButton variant="danger" size="md">
                <Sparkles className="w-4 h-4" />
                Ingest Voice of Customer
              </NeumorphicButton>
            </Link>
          )}

          {role === "executive" && (
            <NeumorphicButton variant="danger" size="md" onClick={() => window.print()}>
              <FileText className="w-4 h-4" />
              Download Board Brief
            </NeumorphicButton>
          )}

          {role === "product_manager" && (
            <Link href="/roadmap">
              <NeumorphicButton variant="danger" size="md">
                <Milestone className="w-4 h-4" />
                Prioritize Roadmap
              </NeumorphicButton>
            </Link>
          )}

          <NeumorphicButton size="md" onClick={loadData} title="Refresh Live Data">
            <RefreshCw className="w-4 h-4 text-slate-muted" />
          </NeumorphicButton>
        </div>
      </div>

      {/* ─────────────────────────────────────────────────────────────
          ROLE VIEW 1: DEVELOPER WORKBENCH
      ───────────────────────────────────────────────────────────── */}
      {role === "developer" && (
        <div className="space-y-6">
          {/* Developer Sprint Status Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            <NeumorphicCard variant="flat" className="border-t-4 border-t-ocean">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-muted uppercase">Sprint Features</span>
                <Code2 className="w-4 h-4 text-ocean" />
              </div>
              <div className="text-2xl font-black text-slate-dark">{features.length}</div>
              <p className="text-[11px] text-ocean font-bold">Assigned to Tech Team</p>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="border-t-4 border-t-amber-500">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-muted uppercase">In Progress / Doing</span>
                <RefreshCw className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-slate-dark">
                {features.filter((f) => f.status === "In_Progress").length}
              </div>
              <p className="text-[11px] text-amber-600 font-bold">Active development branch</p>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="border-t-4 border-t-emerald-600">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-muted uppercase">Completed / Shipped</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <div className="text-2xl font-black text-slate-dark">
                {features.filter((f) => f.status === "Done").length}
              </div>
              <p className="text-[11px] text-emerald-600 font-bold">Production ready</p>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="border-t-4 border-t-crimson">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-muted uppercase">Bugs & Triage</span>
                <Bug className="w-4 h-4 text-crimson" />
              </div>
              <div className="text-2xl font-black text-crimson">{devBugItems.length}</div>
              <p className="text-[11px] text-crimson font-bold">Reported via NLP sentiment</p>
            </NeumorphicCard>
          </div>

          {/* Development Tasks & Bug Triage Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Assigned Tasks & Trello Board Sync */}
            <NeumorphicCard variant="convex" className="lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-extrabold text-slate-dark flex items-center gap-2">
                  <Trello className="w-4 h-4 text-ocean" />
                  Assigned Feature Tasks & Trello Card Pipeline
                </h3>
                <span className="text-xs font-bold text-ocean">1-Click Status Update</span>
              </div>

              <div className="space-y-3">
                {features.map((feat) => (
                  <div
                    key={feat.id}
                    className="p-4 rounded-xl bg-[#F0F4F8] shadow-neo-button border border-white/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-ocean-light text-ocean">
                          {feat.trello_card_id || "TR-CARD"}
                        </span>
                        <h4 className="text-xs font-bold text-slate-dark">{feat.title}</h4>
                      </div>
                      <p className="text-[11px] text-slate-muted line-clamp-1">{feat.description}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <NeumorphicBadge
                        variant={feat.status === "Done" ? "success" : feat.status === "In_Progress" ? "ocean" : "neutral"}
                        size="sm"
                      >
                        {feat.status.replace("_", " ")}
                      </NeumorphicBadge>

                      {feat.status !== "Done" ? (
                        <button
                          onClick={() => handleUpdateFeatureStatus(feat.id, "Done")}
                          className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-emerald-100 text-emerald-700 hover:bg-emerald-200"
                        >
                          Mark Done ✓
                        </button>
                      ) : (
                        <button
                          onClick={() => handleUpdateFeatureStatus(feat.id, "In_Progress")}
                          className="px-2.5 py-1 text-[11px] font-bold rounded-lg bg-sky-100 text-ocean hover:bg-sky-200"
                        >
                          Reopen
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </NeumorphicCard>

            {/* Reported Bugs to Fix */}
            <NeumorphicCard variant="convex" className="lg:col-span-1 border-t-4 border-t-crimson">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-extrabold text-slate-dark flex items-center gap-2">
                  <Bug className="w-4 h-4 text-crimson" />
                  Bug & Stability Triage
                </h3>
              </div>

              <div className="space-y-3">
                {devBugItems.slice(0, 4).map((bugItem) => (
                  <div key={bugItem.id} className="p-3 rounded-xl bg-red-50/60 border border-red-200/50">
                    <div className="flex items-center justify-between text-[10px] font-bold text-crimson mb-1">
                      <span>{bugItem.aspect_category}</span>
                      <span>Score: {bugItem.sentiment_score}</span>
                    </div>
                    <p className="text-xs text-slate-neo font-medium leading-snug">
                      "{bugItem.content}"
                    </p>
                    <span className="text-[9px] text-slate-muted mt-1 block">
                      Reported by {bugItem.customer_name}
                    </span>
                  </div>
                ))}
              </div>
            </NeumorphicCard>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ROLE VIEW 2: MARKETER COMMAND CENTER
      ───────────────────────────────────────────────────────────── */}
      {role === "marketer" && (
        <div className="space-y-6">
          {/* Sentiment Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            <NeumorphicCard variant="flat" className="border-t-4 border-t-crimson">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-muted uppercase">Customer Sentiment</span>
                <Sparkles className="w-4 h-4 text-crimson" />
              </div>
              <div className="text-3xl font-black text-crimson">
                {feedbackSummary ? (feedbackSummary.average_sentiment > 0 ? `+${feedbackSummary.average_sentiment}` : feedbackSummary.average_sentiment) : "+0.64"}
              </div>
              <p className="text-[11px] text-emerald-600 font-bold">Net Positive NPS</p>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="border-t-4 border-t-ocean">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-muted uppercase">Positive Voice</span>
                <Smile className="w-4 h-4 text-ocean" />
              </div>
              <div className="text-2xl font-black text-ocean">{feedbackSummary?.positive_count || 0}</div>
              <p className="text-[11px] text-slate-muted">High satisfaction reviews</p>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="border-t-4 border-t-amber-500">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-muted uppercase">Feature Demands</span>
                <Meh className="w-4 h-4 text-amber-500" />
              </div>
              <div className="text-2xl font-black text-amber-600">{feedbackSummary?.neutral_count || 0}</div>
              <p className="text-[11px] text-slate-muted">Backlog expansion ideas</p>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="border-t-4 border-t-crimson">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold text-slate-muted uppercase">Pain Points / Churn Risk</span>
                <Frown className="w-4 h-4 text-crimson" />
              </div>
              <div className="text-2xl font-black text-crimson">{feedbackSummary?.negative_count || 0}</div>
              <p className="text-[11px] text-crimson font-bold">Retention intervention needed</p>
            </NeumorphicCard>
          </div>

          {/* Competitor Benchmark & Strategic Campaign Opportunities */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <NeumorphicCard variant="convex" className="border-l-4 border-l-crimson">
              <h3 className="text-sm font-extrabold text-slate-dark mb-3 flex items-center gap-2">
                <Target className="w-4 h-4 text-crimson" />
                Growth & Campaign Opportunities (SWOT)
              </h3>
              <ul className="space-y-2.5">
                {(swot?.opportunities || [
                  "Capitalize on customer frustration with legacy cluttered interfaces by championing minimalist design",
                  "Offer real-time predictive churn warnings which save high-value enterprise accounts before contract renewals",
                  "Leverage 72+ Net Promoter Score to launch enterprise referral incentive program",
                ]).map((opp: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-neo font-medium">
                    <span className="w-5 h-5 rounded-lg bg-crimson-light text-crimson font-bold text-[10px] flex items-center justify-center shrink-0 shadow-sm">
                      {idx + 1}
                    </span>
                    <span>{opp}</span>
                  </li>
                ))}
              </ul>
            </NeumorphicCard>

            <NeumorphicCard variant="convex" className="border-l-4 border-l-ocean">
              <h3 className="text-sm font-extrabold text-slate-dark mb-3 flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-ocean" />
                Competitor Attack Angles
              </h3>
              <div className="space-y-3">
                {competitors.map((c) => (
                  <div key={c.id} className="p-3 rounded-xl bg-[#E8EFF6] text-xs">
                    <div className="flex justify-between font-bold text-slate-dark mb-1">
                      <span>{c.competitor_name}</span>
                      <span className="text-ocean">{c.pricing_model}</span>
                    </div>
                    <p className="text-slate-muted text-[11px]">{c.opportunity_gap}</p>
                  </div>
                ))}
              </div>
            </NeumorphicCard>
          </div>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ROLE VIEW 3: EXECUTIVE C-SUITE SUITE
      ───────────────────────────────────────────────────────────── */}
      {role === "executive" && (
        <div className="space-y-6">
          {/* Executive Top Row */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-6">
            <NeumorphicCard variant="flat" className="border-t-4 border-t-ocean">
              <span className="text-[10px] font-bold text-slate-muted uppercase">Consolidated ARR</span>
              <div className="text-2xl font-black text-slate-dark mb-1">
                {summary ? formatCurrency(summary.current_arr) : "$1,008,000"}
              </div>
              <span className="text-xs text-emerald-600 font-bold">+{summary?.growth_mom_pct || 8.4}% MoM</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="border-t-4 border-t-crimson">
              <span className="text-[10px] font-bold text-slate-muted uppercase">Monthly Run-Rate (MRR)</span>
              <div className="text-2xl font-black text-crimson mb-1">
                {summary ? formatCurrency(summary.current_mrr) : "$84,000"}
              </div>
              <span className="text-xs text-slate-muted font-semibold">Healthy recurring cashflow</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="border-t-4 border-t-ocean">
              <span className="text-[10px] font-bold text-slate-muted uppercase">Gross Retention</span>
              <div className="text-2xl font-black text-ocean mb-1">
                {(100 - (summary?.churn_rate || 1.8)).toFixed(1)}%
              </div>
              <span className="text-xs text-emerald-600 font-bold">Churn &lt;2.0%</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="border-t-4 border-t-crimson">
              <span className="text-[10px] font-bold text-slate-muted uppercase">Net Promoter Score</span>
              <div className="text-2xl font-black text-slate-dark mb-1">
                {summary?.net_promoter_score || 72}
              </div>
              <span className="text-xs text-crimson font-bold">Top 5% SaaS Benchmark</span>
            </NeumorphicCard>
          </div>

          {/* Executive Verdict & Predictive Horizon */}
          <NeumorphicCard variant="convex" className="p-6 border-l-4 border-l-crimson">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-sm font-extrabold text-slate-dark uppercase tracking-wider flex items-center gap-2">
                <Award className="w-5 h-5 text-crimson" />
                Quarterly Board Verdict
              </h3>
              <NeumorphicBadge variant="ocean">Executive Aligned</NeumorphicBadge>
            </div>
            <p className="text-sm font-bold text-ocean leading-relaxed mb-4">
              "{summary?.quarterly_verdict || "Accelerating Growth: Product portfolio is operating on healthy unit economics with expanding gross retention."}"
            </p>
            <div className="p-4 rounded-xl bg-[#E8EFF6] flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-dark">
                Scikit-Learn ML Model predicts 6-Month MRR to reach{" "}
                <span className="font-black text-crimson">
                  {forecast?.forecast_points?.length ? formatCurrency(forecast.forecast_points[forecast.forecast_points.length - 1].predicted_mrr) : "$142,000"}
                </span>{" "}
                (R² = {forecast?.r2_score || 0.985}).
              </span>
              <Link href="/analytics">
                <NeumorphicButton variant="primary" size="sm">
                  View Full ML Trajectory &rarr;
                </NeumorphicButton>
              </Link>
            </div>
          </NeumorphicCard>
        </div>
      )}

      {/* ─────────────────────────────────────────────────────────────
          ROLE VIEW 4: PRODUCT MANAGER (FULL GOVERNANCE)
      ───────────────────────────────────────────────────────────── */}
      {role === "product_manager" && (
        <div className="space-y-8">
          {/* KPI Stats Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <NeumorphicCard variant="flat" className="border-t-4 border-t-crimson">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-muted uppercase tracking-wider">
                  Annual Recurring Rev
                </span>
                <div className="w-8 h-8 rounded-xl bg-crimson-light flex items-center justify-center text-crimson shadow-neo-card-sm">
                  <DollarSign className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-dark mb-2 tracking-tight">
                {summary ? formatCurrency(summary.current_arr) : "$1,008,000"}
              </div>
              <div className="flex items-center gap-1.5 text-xs text-crimson font-bold">
                <ArrowUpRight className="w-4 h-4" />
                <span>+{summary?.growth_mom_pct || 8.4}% MoM Velocity</span>
              </div>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="border-t-4 border-t-ocean">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-muted uppercase tracking-wider">
                  Monthly Recurring Rev
                </span>
                <div className="w-8 h-8 rounded-xl bg-ocean-light flex items-center justify-center text-ocean shadow-neo-card-sm">
                  <TrendingUp className="w-4 h-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-dark mb-2 tracking-tight">
                {summary ? formatCurrency(summary.current_mrr) : "$84,000"}
              </div>
              <div className="text-xs text-ocean font-bold">
                Projected: {formatCurrency((summary?.current_mrr || 84000) * 1.08)} next mo.
              </div>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="border-t-4 border-t-ocean">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-muted uppercase tracking-wider">
                  Active Users (MAU)
                </span>
                <div className="w-8 h-8 rounded-xl bg-[#F0F4F8] shadow-neo-button flex items-center justify-center text-slate-dark">
                  <Users className="w-4 h-4 text-ocean" />
                </div>
              </div>
              <div className="text-2xl font-black text-slate-dark mb-2 tracking-tight">
                {summary ? formatNumber(summary.active_users) : "5,800"}
              </div>
              <div className="text-xs text-emerald-600 font-bold">99.2% platform engagement</div>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="border-t-4 border-t-crimson">
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-bold text-slate-muted uppercase tracking-wider">
                  Retention & NPS
                </span>
                <div className="w-8 h-8 rounded-xl bg-crimson-light flex items-center justify-center text-crimson shadow-neo-card-sm">
                  <Award className="w-4 h-4" />
                </div>
              </div>
              <div className="flex items-baseline gap-2 mb-2">
                <span className="text-2xl font-black text-slate-dark">
                  {summary ? summary.net_promoter_score : 72}
                </span>
                <span className="text-xs text-slate-muted font-semibold">NPS Score</span>
              </div>
              <div className="text-xs text-crimson font-bold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-crimson" />
                Churn Rate: {summary?.churn_rate || 1.8}% (Healthy)
              </div>
            </NeumorphicCard>
          </div>

          {/* AI Strategic Opportunities & Risk Alerts */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <NeumorphicCard variant="convex" className="border-l-4 border-l-crimson">
              <div className="flex items-center gap-2 mb-3">
                <Sparkles className="w-5 h-5 text-crimson" />
                <h3 className="text-sm font-extrabold text-slate-dark uppercase tracking-wide">
                  AI Strategic Opportunities
                </h3>
              </div>
              <ul className="space-y-2.5">
                {(summary?.top_opportunities || [
                  "Accelerate rollout of automated churn early warning webhook (AIP-103)",
                  "Leverage 72+ Net Promoter Score to launch enterprise referral incentive program",
                  "Target customers switching away from complex legacy competitors (Aha! & ProductBoard)",
                ]).map((opp: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-neo">
                    <span className="w-5 h-5 rounded-lg bg-crimson-light text-crimson font-bold text-[10px] flex items-center justify-center shrink-0 shadow-sm">
                      {idx + 1}
                    </span>
                    <span className="font-medium leading-relaxed">{opp}</span>
                  </li>
                ))}
              </ul>
            </NeumorphicCard>

            <NeumorphicCard variant="convex" className="border-l-4 border-l-ocean">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="w-4 h-4 text-ocean" />
                <h3 className="text-sm font-extrabold text-slate-dark uppercase tracking-wide">
                  Active Risk & Bottleneck Alerts
                </h3>
              </div>
              <ul className="space-y-2.5">
                {(summary?.top_risks || [
                  "Trello integration sync latency spike observed on peak Monday mornings",
                  "Mid-market tier pricing resistance reported in recent customer feedback",
                ]).map((risk: string, idx: number) => (
                  <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-neo">
                    <span className="w-5 h-5 rounded-lg bg-ocean-light text-ocean font-bold text-[10px] flex items-center justify-center shrink-0 shadow-sm">
                      !
                    </span>
                    <span className="font-medium leading-relaxed">{risk}</span>
                  </li>
                ))}
              </ul>
            </NeumorphicCard>
          </div>

          {/* Products in Flight & Top AI Prioritized Features */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <NeumorphicCard variant="flat" className="lg:col-span-1">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-extrabold text-slate-dark flex items-center gap-2">
                  <Layers className="w-4 h-4 text-crimson" />
                  Active Products
                </h3>
                <Link href="/products" className="text-xs font-bold text-crimson hover:underline">
                  View All &rarr;
                </Link>
              </div>
              <div className="space-y-3">
                {products.map((p) => (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl bg-[#E8EFF6] shadow-neo-card-sm border border-white/60 flex items-center justify-between"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-slate-dark">{p.name}</h4>
                      <p className="text-[11px] text-slate-muted">
                        {p.feature_count} features • {p.feedback_count} feedback
                      </p>
                    </div>
                    <NeumorphicBadge
                      variant={p.stage === "Launch" ? "crimson" : p.stage === "Development" ? "ocean" : "neutral"}
                      size="sm"
                    >
                      {p.stage}
                    </NeumorphicBadge>
                  </div>
                ))}
              </div>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-extrabold text-slate-dark flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-crimson" />
                  Top AI Prioritized Features (RICE + Sentiment Weighted)
                </h3>
                <Link href="/roadmap" className="text-xs font-bold text-ocean hover:underline">
                  Full Roadmap &rarr;
                </Link>
              </div>

              <div className="space-y-3">
                {features.slice(0, 4).map((feat) => (
                  <div
                    key={feat.id}
                    className="p-3.5 rounded-xl bg-[#F0F4F8] shadow-neo-button border border-white/80 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-ocean-light text-ocean">
                          {feat.trello_card_id || "TRELLO-SYNC"}
                        </span>
                        <h4 className="text-xs font-bold text-slate-dark truncate">{feat.title}</h4>
                      </div>
                      <p className="text-[11px] text-slate-muted truncate">
                        {feat.ai_recommendation_reason}
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0">
                      <div className="text-right">
                        <div className="text-xs font-black text-crimson">
                          {feat.ai_priority_score}
                        </div>
                        <div className="text-[9px] text-slate-muted uppercase font-bold">AI Rank</div>
                      </div>
                      <NeumorphicBadge
                        variant={feat.status === "Done" ? "success" : feat.status === "In_Progress" ? "ocean" : "neutral"}
                        size="sm"
                      >
                        {feat.status.replace("_", " ")}
                      </NeumorphicBadge>
                    </div>
                  </div>
                ))}
              </div>
            </NeumorphicCard>
          </div>
        </div>
      )}
    </div>
  );
}
