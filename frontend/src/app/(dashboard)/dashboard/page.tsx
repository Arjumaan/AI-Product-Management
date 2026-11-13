"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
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
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { analyticsApi, productsApi, featuresApi } from "@/lib/api";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicBadge } from "@/components/ui/NeumorphicBadge";
import { formatCurrency, formatNumber } from "@/lib/utils";

export default function DashboardOverviewPage() {
  const { selectedProductId, role } = useAuth();
  const [summary, setSummary] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [topFeatures, setTopFeatures] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [sumData, prods, feats] = await Promise.all([
        analyticsApi.summary(selectedProductId || undefined),
        productsApi.list(),
        featuresApi.list(selectedProductId || undefined),
      ]);
      setSummary(sumData);
      setProducts(prods);
      setTopFeatures(feats.slice(0, 4));
    } catch (err) {
      console.error("Error loading dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [selectedProductId]);

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <h2 className="text-2xl font-black text-slate-dark tracking-tight">
              Executive Portfolio Command
            </h2>
            <NeumorphicBadge variant="ocean">AI Governed</NeumorphicBadge>
          </div>
          <p className="text-xs text-slate-muted">
            Continuous intelligence synthesizing product velocity, customer sentiment, and predictive revenue.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/roadmap">
            <NeumorphicButton variant="primary" size="md">
              <Milestone className="w-4 h-4" />
              Prioritize Roadmap
            </NeumorphicButton>
          </Link>
          <NeumorphicButton size="md" onClick={loadDashboardData} title="Refresh Live Data">
            <RefreshCw className="w-4 h-4 text-slate-muted" />
          </NeumorphicButton>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* ARR Card */}
        <NeumorphicCard variant="flat" className="relative overflow-hidden">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-muted uppercase tracking-wider">
              Annual Recurring Rev
            </span>
            <div className="w-8 h-8 rounded-xl bg-ocean-light flex items-center justify-center text-ocean shadow-neo-card-sm">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-dark mb-2 tracking-tight">
            {summary ? formatCurrency(summary.current_arr) : "$1,008,000"}
          </div>
          <div className="flex items-center gap-1.5 text-xs text-emerald-600 font-bold">
            <ArrowUpRight className="w-4 h-4" />
            <span>+{summary?.growth_mom_pct || 8.4}% MoM Velocity</span>
          </div>
        </NeumorphicCard>

        {/* MRR Card */}
        <NeumorphicCard variant="flat">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-muted uppercase tracking-wider">
              Monthly Recurring Rev
            </span>
            <div className="w-8 h-8 rounded-xl bg-[#F0F4F8] shadow-neo-button flex items-center justify-center text-slate-dark">
              <TrendingUp className="w-4 h-4 text-ocean" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-dark mb-2 tracking-tight">
            {summary ? formatCurrency(summary.current_mrr) : "$84,000"}
          </div>
          <div className="text-xs text-slate-muted font-medium">
            Projected: <span className="font-bold text-ocean">{formatCurrency((summary?.current_mrr || 84000) * 1.08)}</span> next mo.
          </div>
        </NeumorphicCard>

        {/* Active Users */}
        <NeumorphicCard variant="flat">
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
          <div className="text-xs text-emerald-600 font-bold">
            99.2% platform engagement
          </div>
        </NeumorphicCard>

        {/* Churn & NPS */}
        <NeumorphicCard variant="flat">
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
            Churn Rate: {summary?.churn_rate || 1.8}% (Target &lt;2.0%)
          </div>
        </NeumorphicCard>
      </div>

      {/* AI Risk & Strategic Opportunities Banner */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Strategic Opportunities */}
        <NeumorphicCard variant="convex" className="border-l-4 border-l-ocean">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-5 h-5 text-ocean" />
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
                <span className="w-5 h-5 rounded-lg bg-ocean-light text-ocean font-bold text-[10px] flex items-center justify-center shrink-0 shadow-sm">
                  {idx + 1}
                </span>
                <span className="font-medium leading-relaxed">{opp}</span>
              </li>
            ))}
          </ul>
        </NeumorphicCard>

        {/* Active Risk Alerts */}
        <NeumorphicCard variant="convex" className="border-l-4 border-l-crimson">
          <div className="flex items-center gap-2 mb-3">
            <AlertTriangle className="w-5 h-5 text-crimson" />
            <h3 className="text-sm font-extrabold text-slate-dark uppercase tracking-wide">
              Active Risk & Bottleneck Alerts
            </h3>
          </div>
          <ul className="space-y-2.5">
            {(summary?.top_risks || [
              "Jira integration sync latency spike observed on peak Monday mornings",
              "Mid-market tier pricing resistance reported in recent customer feedback",
            ]).map((risk: string, idx: number) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-neo">
                <span className="w-5 h-5 rounded-lg bg-crimson-light text-crimson font-bold text-[10px] flex items-center justify-center shrink-0 shadow-sm">
                  !
                </span>
                <span className="font-medium leading-relaxed">{risk}</span>
              </li>
            ))}
          </ul>
        </NeumorphicCard>
      </div>

      {/* Product Lifecycle Pipeline & Top AI Features */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products in Flight */}
        <NeumorphicCard variant="flat" className="lg:col-span-1">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-extrabold text-slate-dark flex items-center gap-2">
              <Layers className="w-4 h-4 text-ocean" />
              Active Products
            </h3>
            <Link href="/products" className="text-xs font-bold text-ocean hover:underline">
              View All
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
                  variant={p.stage === "Launch" ? "ocean" : p.stage === "Development" ? "warning" : "neutral"}
                  size="sm"
                >
                  {p.stage}
                </NeumorphicBadge>
              </div>
            ))}
          </div>
        </NeumorphicCard>

        {/* Highest AI Ranked Features */}
        <NeumorphicCard variant="flat" className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-extrabold text-slate-dark flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-ocean" />
              Top AI Prioritized Features (RICE + Sentiment Weighted)
            </h3>
            <Link href="/roadmap" className="text-xs font-bold text-ocean hover:underline">
              Full Roadmap &rarr;
            </Link>
          </div>

          <div className="space-y-3">
            {topFeatures.map((feat) => (
              <div
                key={feat.id}
                className="p-3.5 rounded-xl bg-[#F0F4F8] shadow-neo-button border border-white/80 flex items-center justify-between gap-4"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-ocean-light text-ocean">
                      {feat.jira_issue_key || "NEW"}
                    </span>
                    <h4 className="text-xs font-bold text-slate-dark truncate">
                      {feat.title}
                    </h4>
                  </div>
                  <p className="text-[11px] text-slate-muted truncate">
                    {feat.ai_recommendation_reason}
                  </p>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <div className="text-right">
                    <div className="text-xs font-black text-ocean">
                      {feat.ai_priority_score}
                    </div>
                    <div className="text-[9px] text-slate-muted uppercase font-bold">
                      AI Rank
                    </div>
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
  );
}
