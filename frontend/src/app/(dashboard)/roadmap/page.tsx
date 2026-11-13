"use client";

import React, { useState, useEffect } from "react";
import {
  Milestone,
  Plus,
  Sparkles,
  Sliders,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  TrendingUp,
  Layers,
} from "lucide-react";
import { featuresApi, productsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicBadge } from "@/components/ui/NeumorphicBadge";
import { NeumorphicTabs } from "@/components/ui/NeumorphicTabs";
import { NeumorphicModal } from "@/components/ui/NeumorphicModal";
import { NeumorphicInput } from "@/components/ui/NeumorphicInput";

export default function RoadmapPrioritizationPage() {
  const { selectedProductId, role } = useAuth();
  const [features, setFeatures] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("horizons"); // "horizons", "matrix", "backlog"
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<any | null>(null);
  const [isPrioritizing, setIsPrioritizing] = useState(false);

  // New or Edited Feature State
  const [featureForm, setFeatureForm] = useState({
    title: "",
    description: "",
    horizon: "Now",
    status: "Backlog",
    reach: 1000,
    impact: 2.0,
    confidence: 0.8,
    effort: 2.0,
    cost_of_delay: 6.0,
    jira_issue_key: "",
    trello_card_id: "",
  });

  const loadFeatures = async () => {
    setLoading(true);
    try {
      const data = await featuresApi.list(selectedProductId || undefined);
      setFeatures(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFeatures();
  }, [selectedProductId]);

  const handleRunAiPrioritization = async () => {
    if (!selectedProductId) return;
    setIsPrioritizing(true);
    try {
      const res = await featuresApi.prioritize(selectedProductId, {
        weight_rice: 0.5,
        weight_feedback: 0.3,
        weight_market: 0.2,
      });
      setFeatures(res);
    } catch (err) {
      alert("Error calculating AI priorities: " + err);
    } finally {
      setIsPrioritizing(false);
    }
  };

  const openEditModal = (f?: any) => {
    if (f) {
      setSelectedFeature(f);
      setFeatureForm({
        title: f.title,
        description: f.description || "",
        horizon: f.horizon,
        status: f.status,
        reach: f.reach,
        impact: f.impact,
        confidence: f.confidence,
        effort: f.effort,
        cost_of_delay: f.cost_of_delay,
        jira_issue_key: f.jira_issue_key || "",
        trello_card_id: f.trello_card_id || "",
      });
    } else {
      setSelectedFeature(null);
      setFeatureForm({
        title: "",
        description: "",
        horizon: "Now",
        status: "Backlog",
        reach: 1200,
        impact: 2.0,
        confidence: 0.8,
        effort: 2.0,
        cost_of_delay: 5.0,
        jira_issue_key: "",
        trello_card_id: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleSaveFeature = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || !featureForm.title) return;
    try {
      if (selectedFeature) {
        await featuresApi.update(selectedFeature.id, featureForm);
      } else {
        await featuresApi.create({
          product_id: selectedProductId,
          ...featureForm,
        });
      }
      setIsModalOpen(false);
      await loadFeatures();
    } catch (err) {
      alert("Failed to save feature: " + err);
    }
  };

  const currentRice = round((featureForm.reach * featureForm.impact * featureForm.confidence) / Math.max(featureForm.effort, 0.25));
  const currentWsjf = round(featureForm.cost_of_delay / Math.max(featureForm.effort, 0.25));

  function round(num: number) {
    return Math.round(num * 10) / 10;
  }

  const horizons = ["Now", "Next", "Later"];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-dark tracking-tight flex items-center gap-2">
            <Milestone className="w-6 h-6 text-ocean" />
            AI Roadmap & Prioritization Engine
          </h2>
          <p className="text-xs text-slate-muted">
            Multi-criteria prioritization blending RICE, WSJF, customer sentiment, and Jira sprint links.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <NeumorphicButton
            variant="primary"
            onClick={handleRunAiPrioritization}
            disabled={isPrioritizing}
          >
            <Sparkles className={`w-4 h-4 ${isPrioritizing ? "animate-spin" : ""}`} />
            {isPrioritizing ? "Optimizing Model..." : "Run AI Prioritization"}
          </NeumorphicButton>

          <NeumorphicButton onClick={() => openEditModal()}>
            <Plus className="w-4 h-4" />
            Add Feature Proposal
          </NeumorphicButton>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex justify-between items-center">
        <NeumorphicTabs
          tabs={[
            { id: "horizons", label: "Horizon Board (Now / Next / Later)" },
            { id: "matrix", label: "2D Value vs. Effort Matrix" },
            { id: "backlog", label: "Prioritized Backlog Table", count: features.length },
          ]}
          activeTab={activeTab}
          onChange={setActiveTab}
        />
      </div>

      {/* View 1: Horizon Board */}
      {activeTab === "horizons" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {horizons.map((hz) => {
            const hzFeatures = features.filter((f) => f.horizon === hz);
            return (
              <div key={hz} className="space-y-4">
                <div className="p-3.5 rounded-2xl bg-[#F0F4F8] shadow-neo-button border border-white/80 flex items-center justify-between">
                  <div>
                    <h3 className="text-xs font-extrabold text-slate-dark uppercase tracking-wider">
                      {hz === "Now" ? "Current Quarter (Now)" : hz === "Next" ? "Next Quarter (Next)" : "Long-term (Later)"}
                    </h3>
                    <p className="text-[10px] text-slate-muted">
                      {hz === "Now" ? "High confidence sprint execution" : hz === "Next" ? "Discovery & architecture" : "Speculative initiatives"}
                    </p>
                  </div>
                  <span className="w-6 h-6 rounded-lg bg-white text-ocean font-bold text-xs flex items-center justify-center shadow-sm">
                    {hzFeatures.length}
                  </span>
                </div>

                <div className="space-y-4 p-3 rounded-2xl bg-[#E8EFF6] shadow-neo-inset min-h-[450px]">
                  {hzFeatures.map((feat) => (
                    <NeumorphicCard
                      key={feat.id}
                      variant="flat"
                      onClick={() => openEditModal(feat)}
                      hoverEffect
                      className="p-4 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-ocean-light text-ocean">
                            {feat.jira_issue_key || "UNMAPPED"}
                          </span>
                          <span className="text-xs font-black text-ocean">
                            {feat.ai_priority_score} AI pts
                          </span>
                        </div>

                        <h4 className="text-xs font-bold text-slate-dark mb-1 leading-snug">
                          {feat.title}
                        </h4>
                        <p className="text-[11px] text-slate-muted mb-3 line-clamp-2">
                          {feat.ai_recommendation_reason || feat.description}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px]">
                        <div className="flex items-center gap-1.5 font-bold text-slate-muted">
                          <span>RICE: {feat.rice_score}</span>
                          <span>•</span>
                          <span>WSJF: {feat.wsjf_score}</span>
                        </div>
                        <NeumorphicBadge
                          variant={feat.status === "Done" ? "success" : feat.status === "In_Progress" ? "ocean" : "neutral"}
                          size="sm"
                        >
                          {feat.status.replace("_", " ")}
                        </NeumorphicBadge>
                      </div>
                    </NeumorphicCard>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* View 2: 2D Value vs. Effort Matrix */}
      {activeTab === "matrix" && (
        <NeumorphicCard variant="convex" className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-dark">
                Value vs. Effort Decision Matrix
              </h3>
              <p className="text-xs text-slate-muted">
                Quick Wins (High Value, Low Effort) are highlighted in Ocean Blue. High Risk projects in Crimson Red.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 h-[420px] p-4 rounded-2xl bg-[#E8EFF6] shadow-neo-inset">
            {/* Quadrant 1: Quick Wins */}
            <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200/60 flex flex-col justify-between overflow-y-auto">
              <div>
                <span className="text-xs font-black text-ocean uppercase tracking-wider block mb-2">
                  1. Quick Wins (High Reach / Low Effort)
                </span>
                <div className="space-y-2">
                  {features
                    .filter((f) => f.effort <= 2.0 && f.impact >= 1.5)
                    .map((f) => (
                      <div
                        key={f.id}
                        onClick={() => openEditModal(f)}
                        className="p-2 rounded-lg bg-white shadow-sm text-xs font-bold text-slate-dark cursor-pointer hover:border-ocean border border-transparent"
                      >
                        {f.title} <span className="text-ocean text-[10px]">({f.ai_priority_score} pts)</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Quadrant 2: Major Bets */}
            <div className="p-4 rounded-xl bg-emerald-50/70 border border-emerald-200/60 flex flex-col justify-between overflow-y-auto">
              <div>
                <span className="text-xs font-black text-emerald-700 uppercase tracking-wider block mb-2">
                  2. Strategic Bets (High Reach / High Effort)
                </span>
                <div className="space-y-2">
                  {features
                    .filter((f) => f.effort > 2.0 && f.impact >= 1.5)
                    .map((f) => (
                      <div
                        key={f.id}
                        onClick={() => openEditModal(f)}
                        className="p-2 rounded-lg bg-white shadow-sm text-xs font-bold text-slate-dark cursor-pointer hover:border-emerald-500 border border-transparent"
                      >
                        {f.title} <span className="text-emerald-600 text-[10px]">({f.ai_priority_score} pts)</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Quadrant 3: Fill-Ins */}
            <div className="p-4 rounded-xl bg-slate-100/70 border border-slate-200/60 flex flex-col justify-between overflow-y-auto">
              <div>
                <span className="text-xs font-black text-slate-600 uppercase tracking-wider block mb-2">
                  3. Fill-Ins (Low Reach / Low Effort)
                </span>
                <div className="space-y-2">
                  {features
                    .filter((f) => f.effort <= 2.0 && f.impact < 1.5)
                    .map((f) => (
                      <div
                        key={f.id}
                        onClick={() => openEditModal(f)}
                        className="p-2 rounded-lg bg-white shadow-sm text-xs font-bold text-slate-dark cursor-pointer hover:border-slate-400 border border-transparent"
                      >
                        {f.title}
                      </div>
                    ))}
                </div>
              </div>
            </div>

            {/* Quadrant 4: Question Marks / High Risk */}
            <div className="p-4 rounded-xl bg-red-50/70 border border-red-200/60 flex flex-col justify-between overflow-y-auto">
              <div>
                <span className="text-xs font-black text-crimson uppercase tracking-wider block mb-2">
                  4. High Risk / Re-evaluate (Low Reach / High Effort)
                </span>
                <div className="space-y-2">
                  {features
                    .filter((f) => f.effort > 2.0 && f.impact < 1.5)
                    .map((f) => (
                      <div
                        key={f.id}
                        onClick={() => openEditModal(f)}
                        className="p-2 rounded-lg bg-white shadow-sm text-xs font-bold text-slate-dark cursor-pointer hover:border-crimson border border-transparent"
                      >
                        {f.title} <span className="text-crimson text-[10px]">({f.effort} Sprints)</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </NeumorphicCard>
      )}

      {/* View 3: Backlog Table */}
      {activeTab === "backlog" && (
        <NeumorphicCard variant="convex" className="p-0 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#E8EFF6] border-b border-slate-200 text-slate-muted uppercase font-bold text-[10px] tracking-wider">
                <tr>
                  <th className="p-4">Feature & Jira Key</th>
                  <th className="p-4">Horizon</th>
                  <th className="p-4">Reach</th>
                  <th className="p-4">Impact</th>
                  <th className="p-4">Effort</th>
                  <th className="p-4">RICE Score</th>
                  <th className="p-4">AI Priority</th>
                  <th className="p-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200/60 font-medium">
                {features.map((f) => (
                  <tr
                    key={f.id}
                    onClick={() => openEditModal(f)}
                    className="hover:bg-white/40 cursor-pointer transition-colors"
                  >
                    <td className="p-4">
                      <div className="font-bold text-slate-dark">{f.title}</div>
                      <div className="text-[10px] text-ocean">{f.jira_issue_key || "Unassigned"}</div>
                    </td>
                    <td className="p-4">{f.horizon}</td>
                    <td className="p-4">{f.reach} users</td>
                    <td className="p-4">{f.impact}x</td>
                    <td className="p-4">{f.effort} sprints</td>
                    <td className="p-4 font-bold text-slate-dark">{f.rice_score}</td>
                    <td className="p-4">
                      <span className="font-extrabold text-ocean text-xs">
                        {f.ai_priority_score} pts
                      </span>
                    </td>
                    <td className="p-4">
                      <NeumorphicBadge
                        variant={f.status === "Done" ? "success" : f.status === "In_Progress" ? "ocean" : "neutral"}
                        size="sm"
                      >
                        {f.status.replace("_", " ")}
                      </NeumorphicBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NeumorphicCard>
      )}

      {/* Feature & RICE Slider Modal */}
      <NeumorphicModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedFeature ? "Edit Feature & RICE Scoring" : "New Feature Proposal"}
      >
        <form onSubmit={handleSaveFeature} className="space-y-4">
          <NeumorphicInput
            label="Feature Title"
            value={featureForm.title}
            onChange={(e) => setFeatureForm({ ...featureForm, title: e.target.value })}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-muted mb-2 uppercase tracking-wide">
              Description & Specification
            </label>
            <textarea
              className="w-full px-4 py-2.5 rounded-xl bg-[#E8EFF6] text-slate-dark shadow-neo-inset border border-white/60 outline-none text-xs"
              rows={2}
              value={featureForm.description}
              onChange={(e) => setFeatureForm({ ...featureForm, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-muted mb-2 uppercase tracking-wide">
                Roadmap Horizon
              </label>
              <div className="p-1 rounded-xl bg-[#E8EFF6] shadow-neo-inset border border-white/60">
                <select
                  value={featureForm.horizon}
                  onChange={(e) => setFeatureForm({ ...featureForm, horizon: e.target.value })}
                  className="w-full bg-transparent text-xs font-semibold text-slate-dark outline-none p-1.5 cursor-pointer"
                >
                  <option value="Now">Now (This Quarter)</option>
                  <option value="Next">Next (Next Quarter)</option>
                  <option value="Later">Later (Future Horizon)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-muted mb-2 uppercase tracking-wide">
                Execution Status
              </label>
              <div className="p-1 rounded-xl bg-[#E8EFF6] shadow-neo-inset border border-white/60">
                <select
                  value={featureForm.status}
                  onChange={(e) => setFeatureForm({ ...featureForm, status: e.target.value })}
                  className="w-full bg-transparent text-xs font-semibold text-slate-dark outline-none p-1.5 cursor-pointer"
                >
                  <option value="Backlog">Backlog</option>
                  <option value="In_Analysis">In Analysis</option>
                  <option value="Ready">Ready</option>
                  <option value="In_Progress">In Progress</option>
                  <option value="Done">Done</option>
                </select>
              </div>
            </div>
          </div>

          {/* Interactive RICE Metric Sliders */}
          <div className="p-4 rounded-2xl bg-[#E8EFF6] shadow-neo-inset space-y-3">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-black text-slate-dark uppercase tracking-wider flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-ocean" />
                RICE Framework Parameters
              </span>
              <div className="text-xs font-bold text-ocean">
                Computed RICE: <span className="font-black text-sm">{currentRice}</span>
              </div>
            </div>

            {/* Reach */}
            <div>
              <div className="flex justify-between text-xs text-slate-dark font-semibold mb-1">
                <span>Reach (Users impacted):</span>
                <span className="text-ocean font-bold">{featureForm.reach} users</span>
              </div>
              <input
                type="range"
                min="100"
                max="5000"
                step="50"
                value={featureForm.reach}
                onChange={(e) => setFeatureForm({ ...featureForm, reach: parseFloat(e.target.value) })}
                className="w-full accent-ocean cursor-pointer"
              />
            </div>

            {/* Impact */}
            <div>
              <div className="flex justify-between text-xs text-slate-dark font-semibold mb-1">
                <span>Impact (Multiplier):</span>
                <span className="text-ocean font-bold">{featureForm.impact}x</span>
              </div>
              <input
                type="range"
                min="0.25"
                max="3.0"
                step="0.25"
                value={featureForm.impact}
                onChange={(e) => setFeatureForm({ ...featureForm, impact: parseFloat(e.target.value) })}
                className="w-full accent-ocean cursor-pointer"
              />
            </div>

            {/* Confidence */}
            <div>
              <div className="flex justify-between text-xs text-slate-dark font-semibold mb-1">
                <span>Confidence:</span>
                <span className="text-ocean font-bold">{(featureForm.confidence * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="1.0"
                step="0.1"
                value={featureForm.confidence}
                onChange={(e) => setFeatureForm({ ...featureForm, confidence: parseFloat(e.target.value) })}
                className="w-full accent-ocean cursor-pointer"
              />
            </div>

            {/* Effort */}
            <div>
              <div className="flex justify-between text-xs text-slate-dark font-semibold mb-1">
                <span>Effort (Sprints/Person-Months):</span>
                <span className="text-crimson font-bold">{featureForm.effort} sprints</span>
              </div>
              <input
                type="range"
                min="0.5"
                max="5.0"
                step="0.5"
                value={featureForm.effort}
                onChange={(e) => setFeatureForm({ ...featureForm, effort: parseFloat(e.target.value) })}
                className="w-full accent-crimson cursor-pointer"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <NeumorphicInput
              label="Jira Issue Key"
              placeholder="e.g. AIP-104"
              value={featureForm.jira_issue_key}
              onChange={(e) => setFeatureForm({ ...featureForm, jira_issue_key: e.target.value })}
            />
            <NeumorphicInput
              label="Trello Card ID"
              placeholder="e.g. tr-card-99"
              value={featureForm.trello_card_id}
              onChange={(e) => setFeatureForm({ ...featureForm, trello_card_id: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <NeumorphicButton type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </NeumorphicButton>
            <NeumorphicButton type="submit" variant="primary">
              Save Roadmap Feature
            </NeumorphicButton>
          </div>
        </form>
      </NeumorphicModal>
    </div>
  );
}
