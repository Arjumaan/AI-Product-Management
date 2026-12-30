"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  TrendingUp,
  Plus,
  ShieldAlert,
  Sparkles,
  ExternalLink,
  Target,
  Zap,
} from "lucide-react";
import { marketApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicBadge } from "@/components/ui/NeumorphicBadge";
import { NeumorphicModal } from "@/components/ui/NeumorphicModal";
import { NeumorphicInput } from "@/components/ui/NeumorphicInput";

export default function MarketIntelligencePage() {
  const { selectedProductId, role } = useAuth();
  const [competitors, setCompetitors] = useState<any[]>([]);
  const [swot, setSwot] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [form, setForm] = useState({
    competitor_name: "",
    competitor_url: "",
    pricing_model: "",
    market_share_pct: 15.0,
    strengths: "",
    weaknesses: "",
    opportunity_gap: "",
    trend_tag: "",
  });

  const loadMarketData = async () => {
    try {
      const [comps, swotData] = await Promise.all([
        marketApi.list(selectedProductId || undefined),
        marketApi.swot(selectedProductId || undefined),
      ]);
      setCompetitors(comps);
      setSwot(swotData);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadMarketData();
  }, [selectedProductId]);

  const handleAddCompetitor = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || !form.competitor_name) return;
    try {
      await marketApi.create({
        product_id: selectedProductId,
        ...form,
      });
      setIsModalOpen(false);
      setForm({
        competitor_name: "",
        competitor_url: "",
        pricing_model: "",
        market_share_pct: 15.0,
        strengths: "",
        weaknesses: "",
        opportunity_gap: "",
        trend_tag: "",
      });
      await loadMarketData();
    } catch (err: any) {
      alert("Error adding competitor: " + err.message);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-crimson-light text-crimson">
              {role.replace("_", " ")} Workspace
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-dark tracking-tight flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-crimson" />
            Competitors & Market Research
          </h2>
          <p className="text-xs text-slate-muted">
            Track key competitors, strengths, weaknesses, and market opportunities.
          </p>
        </div>

        {(role === "marketer" || role === "product_manager") && (
          <NeumorphicButton variant="danger" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Track Competitor
          </NeumorphicButton>
        )}
      </div>

      {/* AI Strategic Recommendation Banner */}
      {swot?.ai_strategic_recommendation && (
        <NeumorphicCard variant="convex" className="border-l-4 border-l-crimson p-5">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-2xl bg-crimson-light flex items-center justify-center text-crimson shrink-0 shadow-sm">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-xs font-black text-slate-dark uppercase tracking-wider">
                  AI Strategic Growth Mandate
                </h3>
                <NeumorphicBadge variant="ocean" size="sm">Market Advantage</NeumorphicBadge>
              </div>
              <p className="text-xs text-slate-neo font-medium leading-relaxed">
                {swot.ai_strategic_recommendation}
              </p>
            </div>
          </div>
        </NeumorphicCard>
      )}

      {/* Automated SWOT Matrix */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <NeumorphicCard variant="flat" className="border-t-4 border-t-crimson">
          <h3 className="text-xs font-black text-slate-dark uppercase tracking-wider mb-3 flex items-center gap-2">
            <Zap className="w-4 h-4 text-crimson" />
            1. Core Strengths & Advantages
          </h3>
          <ul className="space-y-2">
            {(swot?.strengths || []).map((s: string, idx: number) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-neo font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-crimson mt-1.5 shrink-0" />
                <span>{s}</span>
              </li>
            ))}
          </ul>
        </NeumorphicCard>

        <NeumorphicCard variant="flat" className="border-t-4 border-t-amber-500">
          <h3 className="text-xs font-black text-slate-dark uppercase tracking-wider mb-3 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-amber-500" />
            2. Strategic Weaknesses & Gaps
          </h3>
          <ul className="space-y-2">
            {(swot?.weaknesses || []).map((w: string, idx: number) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-neo font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                <span>{w}</span>
              </li>
            ))}
          </ul>
        </NeumorphicCard>

        <NeumorphicCard variant="flat" className="border-t-4 border-t-ocean">
          <h3 className="text-xs font-black text-slate-dark uppercase tracking-wider mb-3 flex items-center gap-2">
            <Target className="w-4 h-4 text-ocean" />
            3. Market Expansion Opportunities
          </h3>
          <ul className="space-y-2">
            {(swot?.opportunities || []).map((o: string, idx: number) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-neo font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-ocean mt-1.5 shrink-0" />
                <span>{o}</span>
              </li>
            ))}
          </ul>
        </NeumorphicCard>

        <NeumorphicCard variant="flat" className="border-t-4 border-t-crimson">
          <h3 className="text-xs font-black text-slate-dark uppercase tracking-wider mb-3 flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-crimson" />
            4. External Market Threats
          </h3>
          <ul className="space-y-2">
            {(swot?.threats || []).map((t: string, idx: number) => (
              <li key={idx} className="flex items-start gap-2 text-xs text-slate-neo font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-crimson mt-1.5 shrink-0" />
                <span>{t}</span>
              </li>
            ))}
          </ul>
        </NeumorphicCard>
      </div>

      {/* Competitor Benchmark Table */}
      <NeumorphicCard variant="convex" className="p-0 overflow-hidden">
        <div className="p-4 bg-[#E8EFF6] border-b border-slate-200 flex items-center justify-between">
          <h3 className="text-xs font-black text-slate-dark uppercase tracking-wider">
            Direct Competitors Benchmark Matrix
          </h3>
          <span className="text-[10px] text-crimson font-black">AI Monitored</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#F0F4F8] border-b border-slate-200 text-slate-muted uppercase font-bold text-[10px] tracking-wider">
              <tr>
                <th className="p-4">Competitor</th>
                <th className="p-4">Est. Market Share</th>
                <th className="p-4">Pricing Model</th>
                <th className="p-4">Key Strengths</th>
                <th className="p-4">Weaknesses</th>
                <th className="p-4">Opportunity to Exploit</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/60 font-medium">
              {competitors.map((c) => (
                <tr key={c.id} className="hover:bg-white/40 transition-colors">
                  <td className="p-4">
                    <div className="font-bold text-slate-dark flex items-center gap-1.5">
                      {c.competitor_name}
                      {c.competitor_url && (
                        <a
                          href={c.competitor_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-ocean hover:text-sky-700"
                        >
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                    {c.trend_tag && (
                      <span className="text-[10px] text-crimson font-black">
                        #{c.trend_tag}
                      </span>
                    )}
                  </td>
                  <td className="p-4 font-bold text-slate-dark">{c.market_share_pct}%</td>
                  <td className="p-4 text-slate-muted">{c.pricing_model || "Contact Sales"}</td>
                  <td className="p-4 text-slate-neo max-w-xs">{c.strengths}</td>
                  <td className="p-4 text-slate-muted max-w-xs">{c.weaknesses}</td>
                  <td className="p-4 text-crimson font-bold max-w-xs">{c.opportunity_gap}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </NeumorphicCard>

      {/* Track Competitor Modal */}
      <NeumorphicModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Track New Competitor Profile"
      >
        <form onSubmit={handleAddCompetitor} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <NeumorphicInput
              label="Competitor Name"
              placeholder="e.g. ProductBoard"
              value={form.competitor_name}
              onChange={(e) => setForm({ ...form, competitor_name: e.target.value })}
              required
            />
            <NeumorphicInput
              label="Website URL"
              placeholder="https://competitor.com"
              value={form.competitor_url}
              onChange={(e) => setForm({ ...form, competitor_url: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <NeumorphicInput
              label="Pricing Model"
              placeholder="e.g. $49 / user / month"
              value={form.pricing_model}
              onChange={(e) => setForm({ ...form, pricing_model: e.target.value })}
            />
            <NeumorphicInput
              type="number"
              label="Estimated Market Share (%)"
              value={form.market_share_pct}
              onChange={(e) => setForm({ ...form, market_share_pct: parseFloat(e.target.value) })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-muted mb-2 uppercase tracking-wide">
              Observed Competitor Strengths
            </label>
            <textarea
              className="w-full px-4 py-2.5 rounded-xl bg-[#E8EFF6] text-slate-dark shadow-neo-inset border border-white/60 outline-none text-xs"
              rows={2}
              value={form.strengths}
              onChange={(e) => setForm({ ...form, strengths: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-muted mb-2 uppercase tracking-wide">
              Customer-Reported Weaknesses
            </label>
            <textarea
              className="w-full px-4 py-2.5 rounded-xl bg-[#E8EFF6] text-slate-dark shadow-neo-inset border border-white/60 outline-none text-xs"
              rows={2}
              value={form.weaknesses}
              onChange={(e) => setForm({ ...form, weaknesses: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-muted mb-2 uppercase tracking-wide">
              Product Opportunity Gap to Exploit
            </label>
            <textarea
              className="w-full px-4 py-2.5 rounded-xl bg-[#E8EFF6] text-slate-dark shadow-neo-inset border border-white/60 outline-none text-xs"
              rows={2}
              value={form.opportunity_gap}
              onChange={(e) => setForm({ ...form, opportunity_gap: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <NeumorphicButton type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </NeumorphicButton>
            <NeumorphicButton type="submit" variant="danger">
              Save Competitor Profile
            </NeumorphicButton>
          </div>
        </form>
      </NeumorphicModal>
    </div>
  );
}
