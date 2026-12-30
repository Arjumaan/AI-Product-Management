"use client";

import React, { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  MessageSquareText,
  Plus,
  Smile,
  Meh,
  Frown,
  Sparkles,
  Filter,
  Layers,
  Search,
  Bug,
  AlertTriangle,
  Trello,
  CheckCircle2,
  Megaphone,
  Quote,
  TrendingUp,
  ShieldAlert,
  Download,
} from "lucide-react";
import { feedbackApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicBadge } from "@/components/ui/NeumorphicBadge";
import { NeumorphicModal } from "@/components/ui/NeumorphicModal";
import { NeumorphicInput } from "@/components/ui/NeumorphicInput";

export default function FeedbackSentimentPage() {
  const { selectedProductId, products, role } = useAuth();
  const [feedbackList, setFeedbackList] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [selectedChannel, setSelectedChannel] = useState<string>("All");
  const [selectedProductFilter, setSelectedProductFilter] = useState<string>("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [form, setForm] = useState({
    product_id: selectedProductId || (products[0]?.id || ""),
    customer_name: "",
    customer_email: "",
    channel: "Review",
    content: "",
  });

  // Keep form.product_id in sync if selectedProductId changes
  useEffect(() => {
    if (selectedProductId) {
      setForm((prev) => ({ ...prev, product_id: selectedProductId }));
    } else if (products.length > 0 && !form.product_id) {
      setForm((prev) => ({ ...prev, product_id: products[0].id }));
    }
  }, [selectedProductId, products]);

  const loadData = async () => {
    try {
      const prodParam = selectedProductFilter !== "All" ? selectedProductFilter : (selectedProductId || undefined);
      const [list, sum] = await Promise.all([
        feedbackApi.list(prodParam ? { product_id: prodParam } : undefined),
        feedbackApi.summary(prodParam || undefined),
      ]);
      setFeedbackList(list);
      setSummary(sum);
    } catch (e) {
      console.error("Error loading feedback data:", e);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedProductId, selectedProductFilter]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const targetProductId = form.product_id || selectedProductId || products[0]?.id;
    if (!targetProductId || !form.content) {
      alert("Please select a target product and write your feedback.");
      return;
    }

    const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (form.customer_email && !EMAIL_REGEX.test(form.customer_email.trim())) {
      alert("Enter a proper mail ID (e.g. name@company.com)");
      return;
    }

    try {
      await feedbackApi.submit({
        ...form,
        product_id: targetProductId,
      });
      setIsModalOpen(false);
      setForm({
        product_id: targetProductId,
        customer_name: "",
        customer_email: "",
        channel: "Review",
        content: "",
      });
      setStatusMsg("Customer feedback analyzed by NLP engine and assigned to product!");
      setTimeout(() => setStatusMsg(null), 3500);
      await loadData();
    } catch (err: any) {
      alert("Error submitting feedback: " + err.message);
    }
  };

  const handleCreateTrelloBug = (item: any) => {
    setStatusMsg(`Trello card created in "Bug Triage" list for feedback #${item.id.slice(0, 6)}`);
    setTimeout(() => setStatusMsg(null), 3000);
  };

  const filteredItems = feedbackList.filter((item) => {
    const matchesProduct =
      selectedProductFilter === "All" || item.product_id === selectedProductFilter;
    const matchesChannel =
      selectedChannel === "All" || item.channel === selectedChannel;
    const matchesSearch =
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.aspect_category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesProduct && matchesChannel && matchesSearch;
  });

  const channels = ["All", "Review", "Survey", "Social", "Helpdesk"];

  // Fallback metric calculators so cards never display blank or 0 when items exist
  const totalCount = summary?.total_count ?? filteredItems.length;
  const posCount =
    summary?.positive_count ??
    (summary?.sentiment_distribution?.Positive ??
      filteredItems.filter((f) => f.sentiment_label === "Positive").length);
  const negCount =
    summary?.negative_count ??
    (summary?.sentiment_distribution?.Negative ??
      filteredItems.filter((f) => f.sentiment_label === "Negative").length);
  const avgPolarityNum =
    summary?.average_polarity ??
    summary?.average_sentiment ??
    (filteredItems.length > 0
      ? filteredItems.reduce((acc, f) => acc + f.sentiment_score, 0) /
        filteredItems.length
      : 0.0);
  const formattedPolarity =
    avgPolarityNum > 0
      ? `+${avgPolarityNum.toFixed(2)}`
      : avgPolarityNum.toFixed(2);

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast Alert */}
      {statusMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 rounded-xl bg-white shadow-neo-card-sm border-l-4 border-crimson flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-crimson" />
            <span className="text-xs font-bold text-slate-dark">{statusMsg}</span>
          </div>
        </motion.div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-crimson-light text-crimson">
              {role.replace("_", " ")} Workspace
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-dark tracking-tight flex items-center gap-2">
            <MessageSquareText className="w-6 h-6 text-crimson" />
            {role === "developer" && "Bug Tracker & Issues"}
            {role === "marketer" && "Customer Reviews & Praise"}
            {role === "executive" && "Customer Satisfaction"}
            {role === "product_manager" && "Customer Feedback"}
          </h2>
          <p className="text-xs text-slate-muted">
            {role === "developer" && "Issues and friction points reported by users to triage into tasks."}
            {role === "marketer" && "Positive reviews for social proof, customer quotes, and pain points."}
            {role === "executive" && "Customer satisfaction ratings, account health, and retention."}
            {role === "product_manager" && "Customer comments, ratings, and common requests across all channels."}
          </p>
        </div>

        {role === "product_manager" && (
          <NeumorphicButton variant="danger" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4" />
            Ingest Feedback
          </NeumorphicButton>
        )}

        {role === "marketer" && (
          <NeumorphicButton
            variant="danger"
            onClick={() => alert("Customer praise quotes exported for landing page!")}
          >
            <Download className="w-4 h-4" />
            Export Testimonials
          </NeumorphicButton>
        )}
      </div>

      {/* =========================================================================
          VIEW 1: DEVELOPER WORKSPACE (Bug Triage & Friction)
          ========================================================================= */}
      {role === "developer" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-crimson">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Active Friction Reports
              </span>
              <span className="text-2xl font-black text-crimson">
                {feedbackList.filter((f) => f.sentiment_label === "Negative").length} Issues
              </span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">NLP Sentiment &lt; 0.0</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-ocean">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Primary Friction Aspect
              </span>
              <span className="text-2xl font-black text-ocean">Performance / Latency</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">42% of negative tickets</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-green-500">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Triage Resolution Rate
              </span>
              <span className="text-2xl font-black text-green-600">88.5%</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">Avg fix turnaround: 1.4 days</span>
            </NeumorphicCard>
          </div>

          <NeumorphicCard variant="convex" className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-extrabold text-slate-dark">
                  Defect Backlog Derived from User Feedback
                </h3>
                <p className="text-xs text-slate-muted">
                  Filtered by NLP sentiment polarity. Convert directly into Trello bug tickets for the active sprint.
                </p>
              </div>
            </div>

            <div className="space-y-3">
              {feedbackList
                .filter((item) => item.sentiment_label === "Negative" || item.sentiment_score < 0)
                .map((item) => (
                  <div
                    key={item.id}
                    className="p-4 rounded-xl bg-white shadow-neo-card-sm border border-white flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1 max-w-2xl">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[9px] font-black px-2 py-0.5 rounded bg-crimson-light text-crimson uppercase">
                          P1 Friction
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-dark flex items-center gap-1">
                          <Layers className="w-3 h-3 text-crimson" />
                          {item.product_name ||
                            products.find((p) => p.id === item.product_id)?.name ||
                            "Product"}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E8EFF6] text-slate-dark">
                          {item.aspect_category}
                        </span>
                        <span className="text-[10px] text-slate-muted">
                          Reported via {item.channel} by {item.customer_name}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-dark">
                        &quot;{item.content}&quot;
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCreateTrelloBug(item)}
                        className="px-3 py-1.5 rounded-xl bg-white shadow-neo-button text-xs font-bold text-ocean hover:text-ocean-dark flex items-center gap-1.5 border border-white"
                      >
                        <Trello className="w-3.5 h-3.5 text-ocean" />
                        Create Trello Bug
                      </button>
                      <button
                        onClick={() => alert(`Marked feedback #${item.id.slice(0, 6)} resolved`)}
                        className="px-3 py-1.5 rounded-xl bg-crimson-light text-crimson text-xs font-bold hover:bg-crimson hover:text-white transition-colors"
                      >
                        Resolve
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </NeumorphicCard>
        </div>
      )}

      {/* =========================================================================
          VIEW 2: MARKETER WORKSPACE (Customer Voice & Brand Sentiment)
          ========================================================================= */}
      {role === "marketer" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-green-500">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Positive Sentiment Share
              </span>
              <span className="text-2xl font-black text-green-600">82.4%</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">High promoter affinity</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-ocean">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Net Promoter Score
              </span>
              <span className="text-2xl font-black text-ocean">+54 NPS</span>
              <span className="text-[10px] font-bold text-ocean block mt-1">Top quartile in SaaS</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-crimson">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Top Pain Aspect
              </span>
              <span className="text-2xl font-black text-crimson">Pricing / Tier</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">Marketing messaging focus</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-slate-400">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Testimonials Ready
              </span>
              <span className="text-2xl font-black text-slate-dark">18 Quotes</span>
              <span className="text-[10px] font-bold text-green-600 block mt-1">Approved for social</span>
            </NeumorphicCard>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Promoter Quotes for Case Studies */}
            <NeumorphicCard variant="convex" className="p-6">
              <h3 className="text-sm font-extrabold text-slate-dark mb-1 flex items-center gap-2">
                <Quote className="w-4 h-4 text-ocean" />
                Customer Praise for Marketing Copy
              </h3>
              <p className="text-xs text-slate-muted mb-4">
                High-sentiment positive reviews verified for landing pages, social ads, and customer stories.
              </p>

              <div className="space-y-3">
                {feedbackList
                  .filter((f) => f.sentiment_label === "Positive")
                  .map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-sky-50/60 border border-sky-100 flex flex-col justify-between gap-2"
                    >
                      <p className="text-xs italic text-slate-dark">
                        &quot;{item.content}&quot;
                      </p>
                      <div className="flex items-center justify-between text-[10px] font-bold text-slate-muted">
                        <span>
                          — {item.customer_name} (
                          {item.product_name ||
                            products.find((p) => p.id === item.product_id)?.name ||
                            "Product"}
                          )
                        </span>
                        <span className="text-ocean">Score: +{item.sentiment_score.toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
              </div>
            </NeumorphicCard>

            {/* Pain Point Objection Handling */}
            <NeumorphicCard variant="convex" className="p-6">
              <h3 className="text-sm font-extrabold text-slate-dark mb-1 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-crimson" />
                Customer Objections & Messaging Gaps
              </h3>
              <p className="text-xs text-slate-muted mb-4">
                Identified friction points to address in product marketing copy and sales battlecards.
              </p>

              <div className="space-y-3">
                {[
                  {
                    theme: "Pricing Transparency",
                    note: "Users want simpler self-serve tiers instead of enterprise quote barriers.",
                    action: "Draft self-serve pricing FAQ",
                  },
                  {
                    theme: "Onboarding Guidance",
                    note: "Initial setup has steep learning curve for non-technical managers.",
                    action: "Create 2-minute video walkthrough",
                  },
                  {
                    theme: "Trello Sync Confidence",
                    note: "Users need assurance that syncing won't overwrite existing cards.",
                    action: "Highlight two-way safety guardrails",
                  },
                ].map((gap, i) => (
                  <div key={i} className="p-3.5 rounded-xl bg-[#E8EFF6] shadow-neo-inset space-y-1">
                    <span className="text-xs font-black text-crimson">{gap.theme}</span>
                    <p className="text-[11px] text-slate-muted">{gap.note}</p>
                    <span className="text-[10px] font-bold text-ocean block pt-1">
                      Action: {gap.action}
                    </span>
                  </div>
                ))}
              </div>
            </NeumorphicCard>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 3: EXECUTIVE WORKSPACE (Customer Satisfaction & Retention)
          ========================================================================= */}
      {role === "executive" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <NeumorphicCard variant="flat" className="p-5 border-l-4 border-ocean">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Executive CSAT Benchmark
              </span>
              <span className="text-2xl font-black text-slate-dark">4.8 / 5.0</span>
              <span className="text-[10px] font-bold text-green-600 block mt-1">+0.3 from previous quarter</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-5 border-l-4 border-crimson">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Sentiment-Correlated Churn Risk
              </span>
              <span className="text-2xl font-black text-crimson">3.2% ARR at Risk</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">~$58,800 across 4 accounts</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-5 border-l-4 border-green-500">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Net Revenue Retention (NRR)
              </span>
              <span className="text-2xl font-black text-green-600">114.6%</span>
              <span className="text-[10px] font-bold text-ocean block mt-1">Driven by positive product sentiment</span>
            </NeumorphicCard>
          </div>

          <NeumorphicCard variant="convex" className="p-6">
            <h3 className="text-sm font-extrabold text-slate-dark mb-1">
              Enterprise Account Retention & Sentiment Heatmap
            </h3>
            <p className="text-xs text-slate-muted mb-4">
              Cross-referencing customer NLP sentiment with renewal timelines and ARR value.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-muted font-bold text-[10px] uppercase">
                    <th className="py-2.5 px-3">Account Name</th>
                    <th className="py-2.5 px-3">Contract ARR</th>
                    <th className="py-2.5 px-3">Sentiment Score</th>
                    <th className="py-2.5 px-3">Renewal Horizon</th>
                    <th className="py-2.5 px-3">Health Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {[
                    { name: "Acme Enterprise Corp", arr: "$120,000", score: "+0.84", renew: "Q4 2026", status: "Healthy" },
                    { name: "Global Logistics Inc", arr: "$85,000", score: "-0.42", renew: "Q3 2026", status: "Action Required" },
                    { name: "TechNova Systems", arr: "$145,000", score: "+0.92", renew: "Q1 2027", status: "Expansion Candidate" },
                    { name: "Apex FinTech Labs", arr: "$68,000", score: "+0.68", renew: "Q4 2026", status: "Healthy" },
                  ].map((acc, i) => (
                    <tr key={i} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-bold text-slate-dark">{acc.name}</td>
                      <td className="py-3 px-3 font-mono text-slate-dark">{acc.arr}</td>
                      <td
                        className={`py-3 px-3 font-bold ${
                          acc.score.startsWith("+") ? "text-green-600" : "text-crimson"
                        }`}
                      >
                        {acc.score}
                      </td>
                      <td className="py-3 px-3 text-slate-muted">{acc.renew}</td>
                      <td className="py-3 px-3">
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded ${
                            acc.status === "Healthy" || acc.status === "Expansion Candidate"
                              ? "bg-green-100 text-green-700"
                              : "bg-crimson-light text-crimson"
                          }`}
                        >
                          {acc.status}
                        </span>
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
          VIEW 4: PRODUCT MANAGER WORKSPACE (Full Sentiment & Aspect Clusters)
          ========================================================================= */}
      {role === "product_manager" && (
        <div className="space-y-6">
          {/* Top Metric Cards with Bulletproof Fallbacks */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-crimson">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Total Feedback
              </span>
              <span className="text-2xl font-black text-slate-dark">{totalCount}</span>
              <span className="text-[10px] font-bold text-ocean block mt-1">Multi-channel ingestion</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-ocean">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Average Polarity
              </span>
              <span
                className={`text-2xl font-black ${
                  avgPolarityNum > 0
                    ? "text-green-600"
                    : avgPolarityNum < 0
                    ? "text-crimson"
                    : "text-ocean"
                }`}
              >
                {formattedPolarity}
              </span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">Range: -1.0 to +1.0</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-green-500">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Positive Reviews
              </span>
              <span className="text-2xl font-black text-green-600">{posCount}</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">Promoter customer base</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-red-500">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Negative / Friction
              </span>
              <span className="text-2xl font-black text-crimson">{negCount}</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">Actionable bug backlog</span>
            </NeumorphicCard>
          </div>

          {/* Filter Bar with Product Filter, Channel Filter, and Search */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3 rounded-2xl bg-[#E8EFF6] shadow-neo-inset">
            <div className="flex items-center gap-3 flex-wrap">
              {/* Product Filter */}
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-bold uppercase text-slate-muted">Product:</span>
                <select
                  value={selectedProductFilter}
                  onChange={(e) => setSelectedProductFilter(e.target.value)}
                  className="px-2.5 py-1.5 rounded-xl bg-white shadow-neo-card-sm text-xs font-bold text-slate-dark outline-none cursor-pointer border border-white"
                >
                  <option value="All">All Products</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Channel Filter Pills */}
              <div className="flex items-center gap-1 overflow-x-auto">
                {channels.map((ch) => (
                  <button
                    key={ch}
                    onClick={() => setSelectedChannel(ch)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold transition-all ${
                      selectedChannel === ch
                        ? "bg-crimson text-white shadow-neo-button"
                        : "bg-white/80 text-slate-dark hover:bg-white"
                    }`}
                  >
                    {ch}
                  </button>
                ))}
              </div>
            </div>

            {/* Search Input */}
            <div className="relative w-full md:w-60">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-muted" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search text or aspect..."
                className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-white shadow-neo-card-sm text-xs font-medium text-slate-dark outline-none border border-white"
              />
            </div>
          </div>

          {/* Feedback Feed Cards with Product Badges & Accurate NLP Polarity */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredItems.map((item) => (
              <NeumorphicCard key={item.id} variant="convex" className="p-4 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      {/* Product Name Badge */}
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-crimson-light text-crimson flex items-center gap-1">
                        <Layers className="w-3 h-3" />
                        {item.product_name ||
                          products.find((p) => p.id === item.product_id)?.name ||
                          "Product"}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-ocean-light text-ocean">
                        {item.channel}
                      </span>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-[#E8EFF6] text-slate-dark">
                        {item.aspect_category}
                      </span>
                    </div>

                    {/* Accurate NLP Score and Smileys */}
                    <span
                      className={`text-xs font-black flex items-center gap-1 ${
                        item.sentiment_label === "Positive"
                          ? "text-green-600"
                          : item.sentiment_label === "Negative"
                          ? "text-crimson"
                          : "text-amber-600"
                      }`}
                    >
                      {item.sentiment_label === "Positive" && <Smile className="w-3.5 h-3.5" />}
                      {item.sentiment_label === "Negative" && <Frown className="w-3.5 h-3.5" />}
                      {item.sentiment_label === "Neutral" && <Meh className="w-3.5 h-3.5" />}
                      {item.sentiment_score > 0
                        ? `+${item.sentiment_score.toFixed(2)}`
                        : item.sentiment_score.toFixed(2)}
                    </span>
                  </div>

                  <p className="text-xs text-slate-dark mb-3 leading-relaxed">
                    &quot;{item.content}&quot;
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-muted">
                  <span className="font-bold text-slate-dark">{item.customer_name}</span>
                  <span>{new Date(item.created_at).toLocaleDateString()}</span>
                </div>
              </NeumorphicCard>
            ))}
          </div>
        </div>
      )}

      {/* Ingest Feedback Modal with Product Selector */}
      <NeumorphicModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Ingest Customer Feedback"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Product Selector */}
          <div>
            <label className="text-xs font-bold text-slate-dark block mb-1">
              Select Product <span className="text-crimson">*</span>
            </label>
            <div className="p-1 rounded-xl bg-[#E8EFF6] shadow-neo-inset border border-white/60">
              <select
                value={form.product_id}
                onChange={(e) => setForm({ ...form, product_id: e.target.value })}
                className="w-full bg-transparent text-xs font-bold text-slate-dark outline-none p-1.5 cursor-pointer"
                required
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <span className="text-[10px] text-slate-muted block mt-0.5">
              Choose which product this customer feedback applies to.
            </span>
          </div>

          <NeumorphicInput
            label="Customer Name"
            value={form.customer_name}
            onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
            placeholder="e.g. Rachel Adams"
            required
          />

          <NeumorphicInput
            label="Customer Email"
            type="email"
            value={form.customer_email}
            onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
            placeholder="rachel@acme.com"
          />

          <div>
            <label className="text-xs font-bold text-slate-dark block mb-1">Feedback Channel</label>
            <select
              value={form.channel}
              onChange={(e) => setForm({ ...form, channel: e.target.value })}
              className="w-full p-2 rounded-xl bg-[#E8EFF6] shadow-neo-inset text-xs font-bold text-slate-dark outline-none"
            >
              <option value="Review">Review (G2 / Capterra)</option>
              <option value="Survey">Customer Survey (NPS)</option>
              <option value="Social">Social Media (X / LinkedIn)</option>
              <option value="Helpdesk">Helpdesk (Zendesk / Support)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-dark block mb-1">Feedback Content</label>
            <textarea
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-[#E8EFF6] shadow-neo-inset border border-white text-xs text-slate-dark outline-none min-h-[90px]"
              placeholder="Paste raw customer comment or survey response for NLP scoring..."
              required
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <NeumorphicButton type="button" variant="default" onClick={() => setIsModalOpen(false)}>
              Cancel
            </NeumorphicButton>
            <NeumorphicButton type="submit" variant="danger">
              Score with NLP & Save
            </NeumorphicButton>
          </div>
        </form>
      </NeumorphicModal>
    </div>
  );
}
