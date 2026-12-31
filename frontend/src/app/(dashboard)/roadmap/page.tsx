"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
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
  Trello,
  Code2,
  GitPullRequest,
  Check,
  AlertCircle,
  Megaphone,
  DollarSign,
  ShieldAlert,
  ArrowRight,
  Terminal,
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
  const [activeTab, setActiveTab] = useState("default");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState<any | null>(null);
  const [isPrioritizing, setIsPrioritizing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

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
      setStatusMsg("AI Prioritization complete! RICE scores and weights recalculated.");
      setTimeout(() => setStatusMsg(null), 3000);
    } catch (err: any) {
      alert("Error calculating AI priorities: " + err.message);
    } finally {
      setIsPrioritizing(false);
    }
  };

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await featuresApi.update(id, { status: newStatus });
      setFeatures((prev) =>
        prev.map((f) => (f.id === id ? { ...f, status: newStatus } : f))
      );
      setStatusMsg(`Feature status moved to: ${newStatus.replace("_", " ")}`);
      setTimeout(() => setStatusMsg(null), 2500);
    } catch (err: any) {
      alert("Failed to update status: " + err.message);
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
    } catch (err: any) {
      alert("Failed to save feature: " + err.message);
    }
  };

  // --------------------------------------------------------------------------
  // ROLE-SPECIFIC TABS & HEADERS
  // --------------------------------------------------------------------------
  const getTabsForRole = () => {
    if (role === "developer") {
      return [
        { id: "sprint_board", label: "Sprint Tasks" },
        { id: "tech_tasks", label: "Pull Requests" },
        { id: "tech_debt", label: "Technical Improvements" },
      ];
    }
    if (role === "marketer") {
      return [
        { id: "gtm_timeline", label: "Release Schedule" },
        { id: "value_matrix", label: "Customer Value" },
        { id: "messaging", label: "Announcements" },
      ];
    }
    if (role === "executive") {
      return [
        { id: "exec_horizons", label: "Business Horizons" },
        { id: "roi_matrix", label: "Investment & Returns" },
        { id: "risk_radar", label: "Delivery Status" },
      ];
    }
    // Product Manager (default)
    return [
      { id: "horizons", label: "Now / Next / Later" },
      { id: "matrix", label: "Value vs. Effort" },
      { id: "backlog", label: "Feature Backlog" },
    ];
  };

  const tabs = getTabsForRole();
  const currentTab = activeTab === "default" ? tabs[0].id : activeTab;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast alert */}
      <AnimatePresence>
        {statusMsg && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 rounded-xl bg-white shadow-neo-card-sm border-l-4 border-crimson flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-crimson" />
              <span className="text-xs font-bold text-slate-dark">{statusMsg}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Role-Specific Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-crimson-light text-crimson">
              {role.replace("_", " ")} Workspace
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-dark tracking-tight flex items-center gap-2">
            <Milestone className="w-6 h-6 text-crimson" />
            {role === "developer" && "Sprint Tasks & Board"}
            {role === "marketer" && "Feature Releases & Value"}
            {role === "executive" && "Strategic Milestones"}
            {role === "product_manager" && "Feature Roadmap & Priorities"}
          </h2>
          <p className="text-xs text-slate-muted">
            {role === "developer" && "Your active sprint tasks, code reviews, and Trello card status."}
            {role === "marketer" && "Upcoming feature releases, target dates, and launch announcements."}
            {role === "executive" && "High-level feature milestones, investments, and delivery status."}
            {role === "product_manager" && "Plan and prioritize features by customer demand, effort, and impact."}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {(role === "product_manager" || role === "developer") && (
            <NeumorphicButton
              variant="danger"
              onClick={handleRunAiPrioritization}
              loading={isPrioritizing}
            >
              <Sparkles className="w-4 h-4" />
              Run AI Prioritization
            </NeumorphicButton>
          )}

          {role === "product_manager" && (
            <NeumorphicButton variant="default" onClick={() => openEditModal()}>
              <Plus className="w-4 h-4" />
              Add Feature
            </NeumorphicButton>
          )}

          {role === "developer" && (
            <NeumorphicButton variant="default" onClick={() => alert("Branch synced with Trello board!")}>
              <Trello className="w-4 h-4 text-ocean" />
              Sync Trello Sprint
            </NeumorphicButton>
          )}
        </div>
      </div>

      {/* Tab Navigation */}
      <NeumorphicTabs
        tabs={tabs}
        activeTab={currentTab}
        onChange={setActiveTab}
      />

      {/* =========================================================================
          VIEW 1: DEVELOPER WORKSPACE (Sprint Kanban Board)
          ========================================================================= */}
      {role === "developer" && currentTab === "sprint_board" && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[
            { id: "Backlog", label: "Sprint Backlog", color: "text-slate-muted" },
            { id: "In_Progress", label: "In Development", color: "text-ocean" },
            { id: "Code_Review", label: "Code Review / QA", color: "text-crimson" },
            { id: "Done", label: "Done & Staged", color: "text-green-600" },
          ].map((col) => {
            const colFeatures = features.filter((f) => {
              if (col.id === "Code_Review") return f.status === "Testing" || f.status === "Code_Review";
              if (col.id === "Done") return f.status === "Done" || f.status === "Launched";
              return f.status === col.id;
            });

            return (
              <div key={col.id} className="space-y-3">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    <h3 className={`text-xs font-black uppercase tracking-wider ${col.color}`}>
                      {col.label}
                    </h3>
                  </div>
                  <span className="text-xs font-black px-2 py-0.5 rounded-md bg-white shadow-neo-sm text-slate-dark">
                    {colFeatures.length}
                  </span>
                </div>

                <div className="space-y-3 p-3 rounded-2xl bg-[#E8EFF6] shadow-neo-inset min-h-[460px]">
                  {colFeatures.map((feat) => (
                    <motion.div
                      key={feat.id}
                      whileHover={{ y: -2 }}
                      className="p-3.5 rounded-xl bg-white shadow-neo-card-sm border border-white flex flex-col justify-between gap-3"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-ocean-light text-ocean flex items-center gap-1">
                            <Trello className="w-3 h-3" />
                            {feat.trello_card_id || "TR-DEV"}
                          </span>
                          <span className="text-[10px] font-black text-slate-muted">
                            {Math.round(feat.effort * 3)} SP
                          </span>
                        </div>

                        <h4 className="text-xs font-black text-slate-dark leading-snug mb-1">
                          {feat.title}
                        </h4>
                        <p className="text-[11px] text-slate-muted line-clamp-2">
                          {feat.description || "Sprint feature task queued for implementation."}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                        <div className="flex items-center gap-1 font-mono text-[9px] text-slate-muted bg-slate-100 px-1.5 py-0.5 rounded">
                          <Terminal className="w-2.5 h-2.5 text-crimson" />
                          feat/{feat.title.toLowerCase().slice(0, 10).replace(/\s+/g, "-")}
                        </div>

                        {/* Quick 1-Click Status Movers */}
                        <div className="flex items-center gap-1">
                          {col.id === "Backlog" && (
                            <button
                              onClick={() => handleUpdateStatus(feat.id, "In_Progress")}
                              className="px-2 py-1 rounded-md bg-ocean-light text-ocean font-bold hover:bg-ocean hover:text-white transition-colors"
                            >
                              Start
                            </button>
                          )}
                          {col.id === "In_Progress" && (
                            <button
                              onClick={() => handleUpdateStatus(feat.id, "Testing")}
                              className="px-2 py-1 rounded-md bg-crimson-light text-crimson font-bold hover:bg-crimson hover:text-white transition-colors"
                            >
                              Review
                            </button>
                          )}
                          {col.id === "Code_Review" && (
                            <button
                              onClick={() => handleUpdateStatus(feat.id, "Done")}
                              className="px-2 py-1 rounded-md bg-green-100 text-green-700 font-bold hover:bg-green-600 hover:text-white transition-colors"
                            >
                              Done ✓
                            </button>
                          )}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                  {colFeatures.length === 0 && (
                    <div className="h-28 flex items-center justify-center text-xs text-slate-muted border border-dashed border-slate-300 rounded-xl">
                      No tasks in this lane
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Developer Engineering Tasks & Tech Debt Tab */}
      {role === "developer" && currentTab !== "sprint_board" && (
        <NeumorphicCard variant="convex" className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-dark">
                {currentTab === "tech_debt" ? "Technical Debt & Refactoring Queue" : "Engineering PRs & Git Integrations"}
              </h3>
              <p className="text-xs text-slate-muted">
                {currentTab === "tech_debt"
                  ? "Architectural backlog items identified to maintain system reliability and prevent latency regressions."
                  : "Active GitHub pull requests and CI/CD validation pipelines linked to Trello cards."}
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { title: "Optimize Redis connection pool & Celery retry strategy", type: "Backend Infra", impact: "P1 Regress", est: "5 hrs", pr: "#184" },
              { title: "Refactor Next.js App Router dynamic chunk bundling", type: "Frontend Core", impact: "P0 Blocker", est: "3 hrs", pr: "#189" },
              { title: "Migrate raw SQLAlchemy queries to bulk async batching", type: "Database", impact: "P2 Polish", est: "8 hrs", pr: "#192" },
            ].map((item, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-xl bg-white shadow-neo-card-sm border border-white/80 flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-crimson-light text-crimson flex items-center justify-center font-bold text-xs">
                    <Code2 className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-dark">{item.title}</h4>
                    <span className="text-[10px] text-slate-muted font-semibold">
                      {item.type} • PR {item.pr}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[10px] font-black px-2 py-0.5 rounded bg-slate-100 text-slate-dark">
                    Est: {item.est}
                  </span>
                  <span className="text-[10px] font-black px-2 py-0.5 rounded bg-crimson-light text-crimson">
                    {item.impact}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </NeumorphicCard>
      )}

      {/* =========================================================================
          VIEW 2: MARKETER WORKSPACE (Launch Roadmap & GTM Value)
          ========================================================================= */}
      {role === "marketer" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-4">
            <NeumorphicCard variant="convex" className="p-6">
              <h3 className="text-sm font-extrabold text-slate-dark mb-1">
                Customer-Facing Release Schedule
              </h3>
              <p className="text-xs text-slate-muted mb-4">
                Upcoming feature drops with messaging hooks, target customer segments, and promotional assets.
              </p>

              <div className="space-y-3">
                {features.map((feat) => (
                  <div
                    key={feat.id}
                    className="p-4 rounded-xl bg-white shadow-neo-card-sm border border-white flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] font-black px-2 py-0.5 rounded bg-crimson-light text-crimson">
                            {feat.horizon} Horizon
                          </span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-ocean-light text-ocean">
                            Audience Reach: ~{feat.reach} users
                          </span>
                        </div>
                        <h4 className="text-xs font-black text-slate-dark">{feat.title}</h4>
                        <p className="text-[11px] text-slate-muted mt-1">
                          {feat.ai_recommendation_reason || feat.description}
                        </p>
                      </div>
                      <span className="text-xs font-black text-ocean px-2 py-1 rounded-lg bg-sky-50 border border-sky-100">
                        {feat.status.replace("_", " ")}
                      </span>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px]">
                      <span className="font-bold text-slate-dark flex items-center gap-1">
                        <Megaphone className="w-3 h-3 text-crimson" />
                        GTM Hook: &quot;Instant AI Productivity with zero manual friction&quot;
                      </span>
                      <button
                        onClick={() => alert(`Draft announcement created for ${feat.title}`)}
                        className="font-bold text-crimson hover:underline"
                      >
                        Draft Post →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </NeumorphicCard>
          </div>

          <div className="space-y-4">
            <NeumorphicCard variant="convex" className="p-5">
              <h3 className="text-xs font-black uppercase tracking-wider text-crimson mb-3 flex items-center gap-1.5">
                <Megaphone className="w-4 h-4" />
                Marketing Campaign Readiness
              </h3>
              <div className="space-y-3 text-xs">
                {[
                  { name: "Product Hunt Launch Kit", status: "Ready", color: "text-green-600" },
                  { name: "Email Announcement Blast", status: "In Review", color: "text-ocean" },
                  { name: "Sales Enablement Deck", status: "Pending Demo", color: "text-crimson" },
                  { name: "Customer Case Study Quote", status: "Drafted", color: "text-slate-dark" },
                ].map((item, i) => (
                  <div key={i} className="p-2.5 rounded-lg bg-[#E8EFF6] shadow-neo-inset flex items-center justify-between">
                    <span className="font-bold text-slate-dark text-[11px]">{item.name}</span>
                    <span className={`text-[10px] font-black ${item.color}`}>{item.status}</span>
                  </div>
                ))}
              </div>
            </NeumorphicCard>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 3: EXECUTIVE WORKSPACE (Strategic Business Horizons & ROI)
          ========================================================================= */}
      {role === "executive" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <NeumorphicCard variant="flat" className="p-5 border-l-4 border-crimson">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Portfolio CapEx Allocated
              </span>
              <span className="text-2xl font-black text-slate-dark">$480,000</span>
              <span className="text-[10px] font-bold text-ocean block mt-1">Across 14 prioritized features</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-5 border-l-4 border-ocean">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Expected 12M ARR Lift
              </span>
              <span className="text-2xl font-black text-ocean">+$620,000</span>
              <span className="text-[10px] font-bold text-green-600 block mt-1">ROI Multiplier: ~2.3x</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-5 border-l-4 border-slate-400">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Delivery Confidence
              </span>
              <span className="text-2xl font-black text-slate-dark">91.4%</span>
              <span className="text-[10px] font-bold text-crimson block mt-1">2 features flagged at risk</span>
            </NeumorphicCard>
          </div>

          <NeumorphicCard variant="convex" className="p-6">
            <h3 className="text-sm font-extrabold text-slate-dark mb-1">
              Executive Investment & Delivery Horizon
            </h3>
            <p className="text-xs text-slate-muted mb-4">
              High-level feature milestones prioritized by business impact, capital requirement, and risk profile.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-muted font-bold text-[10px] uppercase">
                    <th className="py-2.5 px-3">Strategic Feature</th>
                    <th className="py-2.5 px-3">Horizon</th>
                    <th className="py-2.5 px-3">Est. CapEx</th>
                    <th className="py-2.5 px-3">Target ARR Impact</th>
                    <th className="py-2.5 px-3">Risk Level</th>
                    <th className="py-2.5 px-3">Executive Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {features.map((feat) => (
                    <tr key={feat.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-bold text-slate-dark">
                        {feat.title}
                      </td>
                      <td className="py-3 px-3 font-semibold text-crimson">
                        {feat.horizon}
                      </td>
                      <td className="py-3 px-3 text-slate-dark font-mono">
                        ${Math.round(feat.effort * 12)},000
                      </td>
                      <td className="py-3 px-3 text-ocean font-bold">
                        +${Math.round(feat.impact * feat.reach * 0.4)},000
                      </td>
                      <td className="py-3 px-3">
                        <span className={`text-[10px] font-black px-2 py-0.5 rounded ${
                          feat.effort > 3 ? "bg-crimson-light text-crimson" : "bg-green-100 text-green-700"
                        }`}>
                          {feat.effort > 3 ? "High Risk" : "Controlled"}
                        </span>
                      </td>
                      <td className="py-3 px-3">
                        <NeumorphicBadge
                          variant={feat.status === "Done" ? "success" : "ocean"}
                          size="sm"
                        >
                          {feat.status.replace("_", " ")}
                        </NeumorphicBadge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </NeumorphicCard>
        </div>
      )}

      {/* =========================================================================
          VIEW 4: PRODUCT MANAGER WORKSPACE (Full RICE / WSJF Engine & Horizons)
          ========================================================================= */}
      {role === "product_manager" && currentTab === "horizons" && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {["Now", "Next", "Later"].map((hz) => {
            const hzFeatures = features.filter((f) => f.horizon === hz);
            return (
              <div key={hz} className="space-y-3">
                <div className="flex items-center justify-between px-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-3 h-3 rounded-full ${
                        hz === "Now" ? "bg-crimson" : hz === "Next" ? "bg-ocean" : "bg-slate-400"
                      }`}
                    />
                    <h3 className="text-xs font-black uppercase tracking-wider text-slate-dark">
                      {hz} ({hz === "Now" ? "Q1" : hz === "Next" ? "Q2" : "H2"})
                    </h3>
                  </div>
                  <span className="w-6 h-6 rounded-lg bg-crimson-light text-crimson font-black text-xs flex items-center justify-center shadow-sm">
                    {hzFeatures.length}
                  </span>
                </div>

                <div className="space-y-4 p-3 rounded-2xl bg-[#E8EFF6] shadow-neo-inset min-h-[450px]">
                  {hzFeatures.map((feat) => (
                    <motion.div
                      key={feat.id}
                      whileHover={{ scale: 1.01 }}
                      whileTap={{ scale: 0.99 }}
                    >
                      <NeumorphicCard
                        variant="flat"
                        onClick={() => openEditModal(feat)}
                        hoverEffect
                        className="p-4 flex flex-col justify-between cursor-pointer"
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-ocean-light text-ocean flex items-center gap-1">
                              <Trello className="w-3 h-3 text-ocean" />
                              {feat.trello_card_id || "TR-SYNC"}
                            </span>
                            <span className="text-xs font-black text-crimson">
                              {feat.ai_priority_score} AI pts
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-slate-dark mb-1 leading-snug">
                            {feat.title}
                          </h4>
                          <p className="text-[11px] text-slate-muted mb-2 line-clamp-2">
                            {feat.ai_recommendation_reason || feat.description}
                          </p>
                          {(feat.target_date || feat.dependencies) && (
                            <div className="flex flex-wrap items-center gap-1.5 mb-3">
                              {feat.target_date && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-dark">
                                  Timeline: {new Date(feat.target_date).toLocaleDateString()}
                                </span>
                              )}
                              {feat.dependencies && (
                                <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200">
                                  Depends on: {feat.dependencies}
                                </span>
                              )}
                            </div>
                          )}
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
                    </motion.div>
                  ))}
                  {hzFeatures.length === 0 && (
                    <div className="h-32 flex items-center justify-center text-xs text-slate-muted border border-dashed border-slate-300 rounded-xl">
                      No features scheduled
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* PM Value vs Effort Matrix */}
      {role === "product_manager" && currentTab === "matrix" && (
        <NeumorphicCard variant="convex" className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-dark">
                Value vs. Effort Decision Matrix
              </h3>
              <p className="text-xs text-slate-muted">
                Quick Wins (High Value, Low Effort) in Crimson Red & Ocean Blue.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 h-[420px] p-4 rounded-2xl bg-[#E8EFF6] shadow-neo-inset">
            <div className="p-4 rounded-xl bg-red-50/70 border border-red-200/60 flex flex-col justify-between overflow-y-auto">
              <div>
                <span className="text-xs font-black text-crimson uppercase tracking-wider block mb-2">
                  1. Quick Wins (High Reach / Low Effort)
                </span>
                <div className="space-y-2">
                  {features
                    .filter((f) => f.effort <= 2.0 && f.impact >= 1.5)
                    .map((f) => (
                      <div
                        key={f.id}
                        onClick={() => openEditModal(f)}
                        className="p-2 rounded-lg bg-white shadow-sm text-xs font-bold text-slate-dark cursor-pointer hover:border-crimson border border-transparent"
                      >
                        {f.title} <span className="text-crimson text-[10px]">({f.ai_priority_score} pts)</span>
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-sky-50/70 border border-sky-200/60 flex flex-col justify-between overflow-y-auto">
              <div>
                <span className="text-xs font-black text-ocean uppercase tracking-wider block mb-2">
                  2. Strategic Bets (High Reach / High Effort)
                </span>
                <div className="space-y-2">
                  {features
                    .filter((f) => f.effort > 2.0 && f.impact >= 1.5)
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

            <div className="p-4 rounded-xl bg-slate-100/70 border border-slate-200/60 flex flex-col justify-between overflow-y-auto">
              <div>
                <span className="text-xs font-black text-slate-600 uppercase tracking-wider block mb-2">
                  3. Low Priority Fill-Ins
                </span>
                <div className="space-y-2">
                  {features
                    .filter((f) => f.effort <= 2.0 && f.impact < 1.5)
                    .map((f) => (
                      <div
                        key={f.id}
                        onClick={() => openEditModal(f)}
                        className="p-2 rounded-lg bg-white shadow-sm text-xs font-bold text-slate-dark cursor-pointer"
                      >
                        {f.title}
                      </div>
                    ))}
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-amber-50/70 border border-amber-200/60 flex flex-col justify-between overflow-y-auto">
              <div>
                <span className="text-xs font-black text-amber-700 uppercase tracking-wider block mb-2">
                  4. Time Sinks (Re-evaluate)
                </span>
                <div className="space-y-2">
                  {features
                    .filter((f) => f.effort > 2.0 && f.impact < 1.5)
                    .map((f) => (
                      <div
                        key={f.id}
                        onClick={() => openEditModal(f)}
                        className="p-2 rounded-lg bg-white shadow-sm text-xs font-bold text-slate-dark cursor-pointer"
                      >
                        {f.title}
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </NeumorphicCard>
      )}

      {/* PM Prioritized Backlog */}
      {role === "product_manager" && currentTab === "backlog" && (
        <NeumorphicCard variant="convex" className="p-6">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-muted font-bold text-[10px] uppercase">
                  <th className="py-2.5 px-3">Rank & Feature</th>
                  <th className="py-2.5 px-3">AI Score</th>
                  <th className="py-2.5 px-3">Reach</th>
                  <th className="py-2.5 px-3">Impact</th>
                  <th className="py-2.5 px-3">Confidence</th>
                  <th className="py-2.5 px-3">Effort</th>
                  <th className="py-2.5 px-3">Horizon</th>
                  <th className="py-2.5 px-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium">
                {features.map((feat, i) => (
                  <tr
                    key={feat.id}
                    onClick={() => openEditModal(feat)}
                    className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                  >
                    <td className="py-3 px-3 font-bold text-slate-dark flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-100 text-[10px] flex items-center justify-center font-bold text-slate-muted">
                        {i + 1}
                      </span>
                      {feat.title}
                    </td>
                    <td className="py-3 px-3 font-black text-crimson">
                      {feat.ai_priority_score} pts
                    </td>
                    <td className="py-3 px-3 text-slate-muted">{feat.reach}</td>
                    <td className="py-3 px-3 text-slate-muted">{feat.impact}x</td>
                    <td className="py-3 px-3 text-slate-muted">{Math.round(feat.confidence * 100)}%</td>
                    <td className="py-3 px-3 text-slate-muted">{feat.effort} mo</td>
                    <td className="py-3 px-3">
                      <span className="font-bold text-ocean">{feat.horizon}</span>
                    </td>
                    <td className="py-3 px-3">
                      <NeumorphicBadge
                        variant={feat.status === "Done" ? "success" : "neutral"}
                        size="sm"
                      >
                        {feat.status.replace("_", " ")}
                      </NeumorphicBadge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </NeumorphicCard>
      )}

      {/* Edit / Create Feature Modal */}
      <NeumorphicModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={selectedFeature ? "Edit Feature" : "Scaffold New Roadmap Feature"}
      >
        <form onSubmit={handleSaveFeature} className="space-y-4">
          <NeumorphicInput
            label="Feature Title"
            value={featureForm.title}
            onChange={(e) => setFeatureForm({ ...featureForm, title: e.target.value })}
            required
          />

          <div>
            <label className="text-xs font-bold text-slate-dark block mb-1">Description</label>
            <textarea
              value={featureForm.description}
              onChange={(e) => setFeatureForm({ ...featureForm, description: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-[#E8EFF6] shadow-neo-inset border border-white text-xs text-slate-dark outline-none min-h-[80px]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-dark block mb-1">Horizon</label>
              <select
                value={featureForm.horizon}
                onChange={(e) => setFeatureForm({ ...featureForm, horizon: e.target.value })}
                className="w-full p-2 rounded-xl bg-[#E8EFF6] shadow-neo-inset text-xs font-bold text-slate-dark outline-none"
              >
                <option value="Now">Now (Q1)</option>
                <option value="Next">Next (Q2)</option>
                <option value="Later">Later (H2)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-bold text-slate-dark block mb-1">Status</label>
              <select
                value={featureForm.status}
                onChange={(e) => setFeatureForm({ ...featureForm, status: e.target.value })}
                className="w-full p-2 rounded-xl bg-[#E8EFF6] shadow-neo-inset text-xs font-bold text-slate-dark outline-none"
              >
                <option value="Backlog">Backlog</option>
                <option value="In_Progress">In Progress</option>
                <option value="Testing">Code Review / QA</option>
                <option value="Done">Done</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <NeumorphicInput
              label="Reach (Target Users)"
              type="number"
              value={featureForm.reach}
              onChange={(e) => setFeatureForm({ ...featureForm, reach: Number(e.target.value) })}
            />
            <NeumorphicInput
              label="Impact (0.5 to 3.0)"
              type="number"
              step="0.5"
              value={featureForm.impact}
              onChange={(e) => setFeatureForm({ ...featureForm, impact: Number(e.target.value) })}
            />
            <NeumorphicInput
              label="Confidence (0.1 to 1.0)"
              type="number"
              step="0.1"
              value={featureForm.confidence}
              onChange={(e) => setFeatureForm({ ...featureForm, confidence: Number(e.target.value) })}
            />
            <NeumorphicInput
              label="Effort (Person Months)"
              type="number"
              step="0.5"
              value={featureForm.effort}
              onChange={(e) => setFeatureForm({ ...featureForm, effort: Number(e.target.value) })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <NeumorphicButton type="button" variant="default" onClick={() => setIsModalOpen(false)}>
              Cancel
            </NeumorphicButton>
            <NeumorphicButton type="submit" variant="danger">
              Save Feature
            </NeumorphicButton>
          </div>
        </form>
      </NeumorphicModal>
    </div>
  );
}
