"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart as LineChartIcon,
  TrendingUp,
  AlertTriangle,
  Sparkles,
  Download,
  Calendar,
  CheckCircle,
  Code2,
  GitCommit,
  Clock,
  ShieldCheck,
  Megaphone,
  DollarSign,
  Users,
  Target,
  Printer,
  X,
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import { analyticsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicBadge } from "@/components/ui/NeumorphicBadge";
import { formatCurrency, formatNumber } from "@/lib/utils";

export default function PredictiveAnalyticsPage() {
  const { selectedProductId, role } = useAuth();
  const [metrics, setMetrics] = useState<any[]>([]);
  const [forecast, setForecast] = useState<any>(null);
  const [execSummary, setExecSummary] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showBriefModal, setShowBriefModal] = useState(false);

  useEffect(() => {
    const loadAnalytics = async () => {
      setLoading(true);
      try {
        const [met, fc, sum] = await Promise.all([
          analyticsApi.metrics(selectedProductId || undefined),
          analyticsApi.forecast(selectedProductId || undefined, 6),
          analyticsApi.summary(selectedProductId || undefined),
        ]);
        setMetrics(met);
        setForecast(fc);
        setExecSummary(sum);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    loadAnalytics();
  }, [selectedProductId]);

  const chartData = [
    ...metrics.map((m) => ({
      label: new Date(m.metric_date).toLocaleDateString("en-US", { month: "short", year: "2-digit" }),
      actualMRR: m.mrr,
      predictedMRR: null,
      lowerBound: null,
      upperBound: null,
      activeUsers: m.active_users,
    })),
    ...(forecast?.forecast_points || []).map((fp: any) => ({
      label: fp.month_label,
      actualMRR: null,
      predictedMRR: fp.predicted_mrr,
      lowerBound: fp.lower_bound,
      upperBound: fp.upper_bound,
      activeUsers: fp.predicted_active_users,
    })),
  ];

  const handlePrint = () => {
    window.print();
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
            <LineChartIcon className="w-6 h-6 text-crimson" />
            {role === "developer" && "Performance & Delivery Speed"}
            {role === "marketer" && "Customer Acquisition & Growth"}
            {role === "executive" && "Revenue & Sales Forecast"}
            {role === "product_manager" && "Product Analytics & Growth"}
          </h2>
          <p className="text-xs text-slate-muted">
            {role === "developer" && "Deployment rate, cycle time, defect rates, and sprint completion."}
            {role === "marketer" && "Acquisition costs, signups, channel efficiency, and customer lifetime value."}
            {role === "executive" && "Revenue figures, 6-month sales forecast, and company growth."}
            {role === "product_manager" && "Track active users, feature usage, and estimated monthly revenue."}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href={analyticsApi.reportUrl(selectedProductId || undefined, "csv")}
            download
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm rounded-xl font-medium bg-[#F0F4F8] text-slate-dark shadow-neo-button hover:shadow-neo-button-hover border border-white/80 transition-all"
          >
            <Download className="w-4 h-4 text-ocean" />
            Export CSV Report
          </a>

          {role === "executive" && (
            <NeumorphicButton variant="danger" onClick={() => setShowBriefModal(true)}>
              <Download className="w-4 h-4" />
              Generate Board Brief
            </NeumorphicButton>
          )}

          {role === "developer" && (
            <NeumorphicButton variant="default" onClick={() => alert("CI/CD DORA report exported!")}>
              <Download className="w-4 h-4 text-ocean" />
              Export DORA Report
            </NeumorphicButton>
          )}
        </div>
      </div>

      {/* =========================================================================
          VIEW 1: DEVELOPER WORKSPACE (DORA Metrics & Velocity)
          ========================================================================= */}
      {role === "developer" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-green-500">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">Deployment Frequency</span>
              <span className="text-2xl font-black text-green-600">4.2 / week</span>
              <span className="text-[10px] font-bold text-slate-dark block mt-1">DORA Rating: Elite</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-ocean">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">Lead Time to Change</span>
              <span className="text-2xl font-black text-ocean">18.4 hrs</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">Commit to Staging</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-crimson">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">Change Failure Rate</span>
              <span className="text-2xl font-black text-crimson">1.2%</span>
              <span className="text-[10px] font-bold text-green-600 block mt-1">Industry low defect rate</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-slate-400">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">Time to Recovery (MTTR)</span>
              <span className="text-2xl font-black text-slate-dark">24 mins</span>
              <span className="text-[10px] font-bold text-ocean block mt-1">Automated rollback enabled</span>
            </NeumorphicCard>
          </div>

          <NeumorphicCard variant="convex" className="p-6">
            <h3 className="text-sm font-extrabold text-slate-dark mb-1">
              Sprint Velocity & Story Point Burn-rate (Last 6 Sprints)
            </h3>
            <p className="text-xs text-slate-muted mb-4">
              Consistent engineering throughput measured against sprint commitments.
            </p>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={[
                  { sprint: "Sprint 1", completed: 38, committed: 40 },
                  { sprint: "Sprint 2", completed: 42, committed: 45 },
                  { sprint: "Sprint 3", completed: 46, committed: 46 },
                  { sprint: "Sprint 4", completed: 51, committed: 50 },
                  { sprint: "Sprint 5", completed: 48, committed: 52 },
                  { sprint: "Sprint 6 (Current)", completed: 34, committed: 48 },
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="sprint" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="committed" fill="#94A3B8" radius={[4, 4, 0, 0]} name="Committed SP" />
                  <Bar dataKey="completed" fill="#DC2626" radius={[4, 4, 0, 0]} name="Completed SP" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </NeumorphicCard>
        </div>
      )}

      {/* =========================================================================
          VIEW 2: MARKETER WORKSPACE (Growth Funnel & Acquisition)
          ========================================================================= */}
      {role === "marketer" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-crimson">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">Blended CAC</span>
              <span className="text-2xl font-black text-crimson">$340</span>
              <span className="text-[10px] font-bold text-green-600 block mt-1">-14% from Q2</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-ocean">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">Customer LTV</span>
              <span className="text-2xl font-black text-ocean">$3,200</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">LTV:CAC ratio: 9.4x</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-green-500">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">MQL to SQL Rate</span>
              <span className="text-2xl font-black text-green-600">18.4%</span>
              <span className="text-[10px] font-bold text-ocean block mt-1">High purchase intent</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-slate-400">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">Trial Conversion</span>
              <span className="text-2xl font-black text-slate-dark">12.8%</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">Self-serve signup</span>
            </NeumorphicCard>
          </div>

          <NeumorphicCard variant="convex" className="p-6">
            <h3 className="text-sm font-extrabold text-slate-dark mb-1">
              Customer Acquisition by Inbound Channel
            </h3>
            <p className="text-xs text-slate-muted mb-4">
              Channel conversion efficiency and customer acquisition cost across active marketing initiatives.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-muted font-bold text-[10px] uppercase">
                    <th className="py-2.5 px-3">Acquisition Channel</th>
                    <th className="py-2.5 px-3">Visitors</th>
                    <th className="py-2.5 px-3">Signups</th>
                    <th className="py-2.5 px-3">Channel CAC</th>
                    <th className="py-2.5 px-3">Conversion</th>
                    <th className="py-2.5 px-3">Efficiency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {[
                    { ch: "Organic Search / SEO", vis: "42,000", sign: "3,120", cac: "$110", conv: "7.4%", eff: "High" },
                    { ch: "Product Hunt & Launch Viral", vis: "28,500", sign: "2,450", cac: "$85", conv: "8.6%", eff: "Very High" },
                    { ch: "LinkedIn & Paid Social", vis: "18,200", sign: "1,140", cac: "$420", conv: "6.2%", eff: "Moderate" },
                    { ch: "Partner Co-Marketing", vis: "12,400", sign: "980", cac: "$210", conv: "7.9%", eff: "High" },
                  ].map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3 font-bold text-slate-dark">{item.ch}</td>
                      <td className="py-3 px-3 text-slate-muted">{item.vis}</td>
                      <td className="py-3 px-3 text-ocean font-bold">{item.sign}</td>
                      <td className="py-3 px-3 font-mono text-slate-dark">{item.cac}</td>
                      <td className="py-3 px-3 text-slate-muted">{item.conv}</td>
                      <td className="py-3 px-3">
                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-green-100 text-green-700">
                          {item.eff}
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
          VIEW 3: EXECUTIVE & PM WORKSPACE (Scikit-Learn ML Predictive Curve)
          ========================================================================= */}
      {(role === "executive" || role === "product_manager") && (
        <div className="space-y-6">
          {/* Executive KPI summary */}
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-crimson">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">Annual Run-Rate (ARR)</span>
              <span className="text-2xl font-black text-slate-dark">$1,840,000</span>
              <span className="text-[10px] font-bold text-ocean block mt-1">MRR: $153,300 (+8.4% MoM)</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-ocean">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">6-Mo Scikit-ML Forecast</span>
              <span className="text-2xl font-black text-ocean">$2,420,000</span>
              <span className="text-[10px] font-bold text-green-600 block mt-1">+31.5% projected lift</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-green-500">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">Gross Margin & Retention</span>
              <span className="text-2xl font-black text-green-600">78.4%</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">94.2% Gross Retention</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-slate-400">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">Cash Runway</span>
              <span className="text-2xl font-black text-slate-dark">24.6 mo</span>
              <span className="text-[10px] font-bold text-crimson block mt-1">Burn rate: $38k / mo</span>
            </NeumorphicCard>
          </div>

          {/* Interactive ML Time-Series Chart */}
          <NeumorphicCard variant="convex" className="p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-sm font-extrabold text-slate-dark flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-crimson" />
                  Scikit-Learn ML Revenue Trajectory (Actuals + 6-Month Horizon)
                </h3>
                <p className="text-xs text-slate-muted">
                  Linear regression model trained on historical product subscriptions with 95% confidence bands.
                </p>
              </div>

              <div className="flex items-center gap-3 text-xs font-bold">
                <span className="flex items-center gap-1.5 text-slate-dark">
                  <span className="w-3 h-1 bg-crimson rounded-full" /> Actual MRR
                </span>
                <span className="flex items-center gap-1.5 text-ocean">
                  <span className="w-3 h-1 bg-ocean rounded-full" /> Predicted MRR
                </span>
                <span className="flex items-center gap-1.5 text-slate-muted">
                  <span className="w-3 h-2 bg-sky-100 rounded" /> 95% Confidence Band
                </span>
              </div>
            </div>

            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={chartData} margin={{ top: 10, right: 20, left: 20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                  <YAxis
                    tick={{ fontSize: 11 }}
                    tickFormatter={(val) => `$${Math.round(val / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(val: any) => [formatCurrency(val), "MRR"]}
                    contentStyle={{
                      backgroundColor: "rgba(255, 255, 255, 0.95)",
                      borderRadius: "12px",
                      boxShadow: "0 8px 16px rgba(0,0,0,0.1)",
                      border: "none",
                      fontSize: "12px",
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="upperBound"
                    stroke="transparent"
                    fill="#BAE6FD"
                    fillOpacity={0.4}
                  />
                  <Area
                    type="monotone"
                    dataKey="lowerBound"
                    stroke="transparent"
                    fill="#FFFFFF"
                    fillOpacity={1.0}
                  />
                  <Line
                    type="monotone"
                    dataKey="actualMRR"
                    stroke="#DC2626"
                    strokeWidth={3}
                    dot={{ r: 4, fill: "#DC2626" }}
                  />
                  <Line
                    type="monotone"
                    dataKey="predictedMRR"
                    stroke="#0077B6"
                    strokeWidth={3}
                    strokeDasharray="5 5"
                    dot={{ r: 4, fill: "#0077B6" }}
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </NeumorphicCard>
        </div>
      )}

      {/* Board Brief Printable Modal */}
      <AnimatePresence>
        {showBriefModal && (
          <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm flex items-center justify-center p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-3xl p-8 max-w-2xl w-full shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b pb-4">
                <div>
                  <h3 className="text-xl font-black text-slate-dark">
                    Executive Board Brief — Omni AI
                  </h3>
                  <p className="text-xs text-slate-muted">Confidential • Generated for Marcus Vance (VP Product)</p>
                </div>
                <button
                  onClick={() => setShowBriefModal(false)}
                  className="p-1 rounded-full text-slate-400 hover:text-slate-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4 text-xs text-slate-dark leading-relaxed">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="font-black text-crimson text-sm mb-1">Executive Summary</h4>
                  <p>
                    Omni AI is executing in line with 2026 growth targets. ARR currently stands at <strong>$1.84M</strong>, 
                    with a predictive 6-month run rate scaling to <strong>$2.42M</strong> (+31.5% lift). Gross retention 
                    remains healthy at 94.2% with a 24.6 month cash runway.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-muted uppercase font-bold block">CapEx Allocated</span>
                    <span className="text-sm font-black text-slate-dark">$1.45M across 3 products</span>
                  </div>
                  <div className="p-3 rounded-lg border border-slate-200">
                    <span className="text-[10px] text-slate-muted uppercase font-bold block">Trello Sprint Velocity</span>
                    <span className="text-sm font-black text-ocean">48 SP / sprint (98% completion)</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200">
                  <h4 className="font-black text-ocean text-sm mb-1">Strategic Risks & Mitigation</h4>
                  <p>
                    Two initiatives require engineering optimization in Redis caching to support 50,000+ active users. 
                    Commercial launch for Synthetix Search Copilot is scheduled for Q4 2026.
                  </p>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4 border-t">
                <NeumorphicButton variant="default" onClick={() => setShowBriefModal(false)}>
                  Close
                </NeumorphicButton>
                <NeumorphicButton variant="danger" onClick={handlePrint}>
                  <Printer className="w-4 h-4" />
                  Print / Save PDF
                </NeumorphicButton>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
