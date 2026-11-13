"use client";

import React, { useState, useEffect } from "react";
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
} from "lucide-react";
import { feedbackApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicBadge } from "@/components/ui/NeumorphicBadge";
import { NeumorphicModal } from "@/components/ui/NeumorphicModal";
import { NeumorphicInput } from "@/components/ui/NeumorphicInput";

export default function FeedbackSentimentPage() {
  const { selectedProductId } = useAuth();
  const [feedbackList, setFeedbackList] = useState<any[]>([]);
  const [summary, setSummary] = useState<any>(null);
  const [selectedChannel, setSelectedChannel] = useState<string>("All");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    channel: "Review",
    content: "",
  });

  const loadData = async () => {
    try {
      const [list, sum] = await Promise.all([
        feedbackApi.list(selectedProductId ? { product_id: selectedProductId } : undefined),
        feedbackApi.summary(selectedProductId || undefined),
      ]);
      setFeedbackList(list);
      setSummary(sum);
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    loadData();
  }, [selectedProductId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || !form.content) return;
    try {
      await feedbackApi.submit({
        product_id: selectedProductId,
        ...form,
      });
      setIsModalOpen(false);
      setForm({ customer_name: "", customer_email: "", channel: "Review", content: "" });
      await loadData();
    } catch (err) {
      alert("Error submitting feedback: " + err);
    }
  };

  const filteredItems = feedbackList.filter((item) => {
    const matchesChannel = selectedChannel === "All" || item.channel === selectedChannel;
    const matchesSearch =
      item.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.aspect_category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesChannel && matchesSearch;
  });

  const channels = ["All", "Review", "Survey", "Social", "Helpdesk"];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-dark tracking-tight flex items-center gap-2">
            <MessageSquareText className="w-6 h-6 text-ocean" />
            Customer Voice & NLP Sentiment Engine
          </h2>
          <p className="text-xs text-slate-muted">
            Continuous NLP polarity scoring (-1.0 to +1.0) and aspect clustering across all feedback channels.
          </p>
        </div>

        <NeumorphicButton variant="primary" onClick={() => setIsModalOpen(true)}>
          <Plus className="w-4 h-4" />
          Ingest Feedback
        </NeumorphicButton>
      </div>

      {/* Sentiment Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {/* Polarity Score Card */}
        <NeumorphicCard variant="flat">
          <span className="text-xs font-bold text-slate-muted uppercase tracking-wider block mb-2">
            Average Sentiment Polarity
          </span>
          <div className="flex items-baseline gap-2 mb-2">
            <span className="text-3xl font-black text-ocean">
              {summary ? (summary.average_sentiment > 0 ? `+${summary.average_sentiment}` : summary.average_sentiment) : "+0.45"}
            </span>
            <span className="text-xs font-bold text-slate-muted">/ 1.0</span>
          </div>
          <NeumorphicBadge variant="ocean" size="sm">
            Net Positive Customer Sentiment
          </NeumorphicBadge>
        </NeumorphicCard>

        {/* Positive Sentiment */}
        <NeumorphicCard variant="flat">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-muted uppercase tracking-wider">
              Positive Feedback
            </span>
            <Smile className="w-5 h-5 text-ocean" />
          </div>
          <div className="text-2xl font-black text-slate-dark mb-1">
            {summary?.positive_count || 0}
          </div>
          <p className="text-[11px] text-emerald-600 font-semibold">
            {summary ? Math.round((summary.positive_count / Math.max(summary.total_count, 1)) * 100) : 0}% of all responses
          </p>
        </NeumorphicCard>

        {/* Neutral Sentiment */}
        <NeumorphicCard variant="flat">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-muted uppercase tracking-wider">
              Neutral / Feature Requests
            </span>
            <Meh className="w-5 h-5 text-amber-500" />
          </div>
          <div className="text-2xl font-black text-slate-dark mb-1">
            {summary?.neutral_count || 0}
          </div>
          <p className="text-[11px] text-slate-muted font-semibold">
            Ideas & backlog suggestions
          </p>
        </NeumorphicCard>

        {/* Negative / Pain Points */}
        <NeumorphicCard variant="flat">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-slate-muted uppercase tracking-wider">
              Negative / Pain Points
            </span>
            <Frown className="w-5 h-5 text-crimson" />
          </div>
          <div className="text-2xl font-black text-slate-dark mb-1">
            {summary?.negative_count || 0}
          </div>
          <p className="text-[11px] text-crimson font-semibold">
            High priority triage required
          </p>
        </NeumorphicCard>
      </div>

      {/* Aspect Breakdown & Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Aspect Categorization Radar / List */}
        <NeumorphicCard variant="convex" className="lg:col-span-1">
          <div className="flex items-center gap-2 mb-4">
            <Sparkles className="w-4 h-4 text-ocean" />
            <h3 className="text-sm font-extrabold text-slate-dark uppercase tracking-wide">
              Aspect Classification
            </h3>
          </div>

          <div className="space-y-3">
            {summary?.aspect_breakdown &&
              Object.entries(summary.aspect_breakdown).map(([aspect, count]) => {
                const total = summary.total_count || 1;
                const pct = Math.round(((count as number) / total) * 100);
                return (
                  <div key={aspect} className="p-3 rounded-xl bg-[#E8EFF6] shadow-neo-card-sm">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-dark mb-1">
                      <span>{aspect}</span>
                      <span className="text-ocean">{count as number} items ({pct}%)</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/80 overflow-hidden shadow-inner">
                      <div
                        className="h-full bg-ocean rounded-full transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </NeumorphicCard>

        {/* Live Feedback Feed */}
        <div className="lg:col-span-2 space-y-4">
          {/* Channel Filters and Search */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#E8EFF6] shadow-neo-inset">
              {channels.map((ch) => (
                <button
                  key={ch}
                  onClick={() => setSelectedChannel(ch)}
                  className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                    selectedChannel === ch
                      ? "bg-[#F0F4F8] text-ocean shadow-neo-button border border-white/80"
                      : "text-slate-muted hover:text-slate-dark"
                  }`}
                >
                  {ch}
                </button>
              ))}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search feedback or pain points..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 rounded-xl bg-[#E8EFF6] text-xs shadow-neo-inset border border-white/60 outline-none text-slate-dark"
              />
            </div>
          </div>

          {/* Feedback Items List */}
          <div className="space-y-3">
            {filteredItems.map((item) => (
              <NeumorphicCard key={item.id} variant="flat" className="p-4">
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <span className="text-xs font-bold text-slate-dark mr-2">
                      {item.customer_name}
                    </span>
                    <span className="text-[10px] text-slate-muted">
                      via {item.channel} • {new Date(item.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <NeumorphicBadge
                      variant={
                        item.sentiment_label === "Positive"
                          ? "ocean"
                          : item.sentiment_label === "Negative"
                          ? "crimson"
                          : "neutral"
                      }
                      size="sm"
                    >
                      {item.sentiment_label === "Positive" ? (
                        <Smile className="w-3 h-3" />
                      ) : item.sentiment_label === "Negative" ? (
                        <Frown className="w-3 h-3" />
                      ) : (
                        <Meh className="w-3 h-3" />
                      )}
                      <span>{item.sentiment_score > 0 ? `+${item.sentiment_score}` : item.sentiment_score}</span>
                    </NeumorphicBadge>

                    <NeumorphicBadge variant="neutral" size="sm">
                      {item.aspect_category}
                    </NeumorphicBadge>
                  </div>
                </div>

                <p className="text-xs text-slate-neo leading-relaxed mb-2 font-medium">
                  "{item.content}"
                </p>

                {item.key_phrases && (
                  <div className="flex flex-wrap gap-1">
                    {item.key_phrases.split(",").map((phrase: string, idx: number) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 rounded-md bg-white text-[9px] font-semibold text-slate-muted shadow-sm"
                      >
                        #{phrase.trim()}
                      </span>
                    ))}
                  </div>
                )}
              </NeumorphicCard>
            ))}
          </div>
        </div>
      </div>

      {/* Ingest Feedback Modal */}
      <NeumorphicModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Ingest Customer Feedback"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <NeumorphicInput
              label="Customer Name"
              placeholder="e.g. Rachel Adams"
              value={form.customer_name}
              onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
              required
            />
            <NeumorphicInput
              type="email"
              label="Customer Email"
              placeholder="e.g. rachel@enterprise.com"
              value={form.customer_email}
              onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-muted mb-2 uppercase tracking-wide">
              Feedback Channel
            </label>
            <div className="p-1 rounded-xl bg-[#E8EFF6] shadow-neo-inset border border-white/60">
              <select
                value={form.channel}
                onChange={(e) => setForm({ ...form, channel: e.target.value })}
                className="w-full bg-transparent text-xs font-semibold text-slate-dark outline-none p-1.5 cursor-pointer"
              >
                <option value="Review">G2 / Capterra Review</option>
                <option value="Survey">NPS Survey Response</option>
                <option value="Social">Twitter / Social Media Mention</option>
                <option value="Helpdesk">Zendesk / Intercom Ticket</option>
                <option value="Interview">User Research Interview</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-muted mb-2 uppercase tracking-wide">
              Feedback Content (NLP Analyzed)
            </label>
            <textarea
              className="w-full px-4 py-2.5 rounded-xl bg-[#E8EFF6] text-slate-dark shadow-neo-inset border border-white/60 outline-none text-xs"
              rows={4}
              placeholder="Paste raw customer feedback or verbatim quote..."
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
            />
          </div>

          <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-ocean flex items-center gap-2">
            <Sparkles className="w-4 h-4 shrink-0" />
            <span>
              The NLP classifier will automatically score polarity (-1.0 to +1.0) and assign the aspect category upon ingestion.
            </span>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <NeumorphicButton type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </NeumorphicButton>
            <NeumorphicButton type="submit" variant="primary">
              Run NLP & Save
            </NeumorphicButton>
          </div>
        </form>
      </NeumorphicModal>
    </div>
  );
}
