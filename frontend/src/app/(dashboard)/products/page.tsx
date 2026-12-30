"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Layers,
  Plus,
  ArrowRight,
  ArrowLeft,
  Calendar,
  Trash2,
  Code2,
  Server,
  GitBranch,
  ExternalLink,
  ShieldCheck,
  Megaphone,
  CheckCircle2,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  FileText,
  Play,
} from "lucide-react";
import { productsApi } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { NeumorphicCard } from "@/components/ui/NeumorphicCard";
import { NeumorphicButton } from "@/components/ui/NeumorphicButton";
import { NeumorphicBadge } from "@/components/ui/NeumorphicBadge";
import { NeumorphicModal } from "@/components/ui/NeumorphicModal";
import { NeumorphicInput } from "@/components/ui/NeumorphicInput";

const STAGES = ["Ideation", "Discovery", "Development", "Testing", "Launch", "Maintenance"];

export default function ProductsLifecyclePage() {
  const { role, refreshProducts } = useAuth();
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    stage: "Ideation",
    target_launch_date: "",
  });

  const loadProducts = async () => {
    setLoading(true);
    try {
      const data = await productsApi.list();
      setProducts(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleStageChange = async (productId: string, newStage: string) => {
    try {
      await productsApi.update(productId, { stage: newStage });
      setStatusMessage(`Initiative moved to stage: ${newStage}`);
      setTimeout(() => setStatusMessage(null), 3000);
      await loadProducts();
      await refreshProducts();
    } catch (err: any) {
      alert("Error updating stage: " + err.message);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name) return;
    try {
      await productsApi.create({
        name: newProduct.name,
        description: newProduct.description,
        stage: newProduct.stage,
        target_launch_date: newProduct.target_launch_date
          ? new Date(newProduct.target_launch_date).toISOString()
          : null,
      });
      setIsModalOpen(false);
      setNewProduct({ name: "", description: "", stage: "Ideation", target_launch_date: "" });
      setStatusMessage("New product initiative scaffolded successfully!");
      setTimeout(() => setStatusMessage(null), 3000);
      await loadProducts();
      await refreshProducts();
    } catch (err: any) {
      alert("Failed to create product: " + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await productsApi.delete(id);
      await loadProducts();
      await refreshProducts();
    } catch (err: any) {
      alert("Failed to delete: " + err.message);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Toast Notification */}
      <AnimatePresence>
        {statusMessage && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="p-3 rounded-xl bg-white shadow-neo-card-sm border-l-4 border-crimson flex items-center justify-between"
          >
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-crimson" />
              <span className="text-xs font-bold text-slate-dark">{statusMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] font-black uppercase px-2 py-0.5 rounded bg-crimson-light text-crimson">
              {role.replace("_", " ")} Workspace
            </span>
          </div>
          <h2 className="text-2xl font-black text-slate-dark tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-crimson" />
            {role === "developer" && "Services & APIs"}
            {role === "marketer" && "Product Launches"}
            {role === "executive" && "Product Portfolio"}
            {role === "product_manager" && "Products & Stages"}
          </h2>
          <p className="text-xs text-slate-muted">
            {role === "developer" && "System components, APIs, and staging deployments."}
            {role === "marketer" && "Launch readiness, marketing checklists, and campaign assets."}
            {role === "executive" && "Overview of active products, budgets, and target revenue."}
            {role === "product_manager" && "Track products as they move from idea to launch."}
          </p>
        </div>

        {role === "product_manager" && (
          <NeumorphicButton variant="danger" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4" />
            New Product Initiative
          </NeumorphicButton>
        )}

        {role === "developer" && (
          <NeumorphicButton variant="default" onClick={() => alert("All 4 service endpoints responding with 200 OK!")}>
            <Server className="w-4 h-4 text-ocean" />
            Check API Health
          </NeumorphicButton>
        )}
      </div>

      {/* =========================================================================
          VIEW 1: DEVELOPER WORKSPACE (Service Architecture & Engineering Initiatives)
          ========================================================================= */}
      {role === "developer" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-ocean">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">Microservices</span>
              <span className="text-xl font-black text-slate-dark">4 Online</span>
              <span className="text-[10px] font-bold text-green-600 block mt-1">Uvicorn + Next.js + Celery + Redis</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-crimson">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">Active Branch</span>
              <span className="text-xl font-black text-crimson">origin/main</span>
              <span className="text-[10px] font-bold text-slate-dark block mt-1">Commit 82e5a9d (Clean)</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-green-500">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">API Health</span>
              <span className="text-xl font-black text-green-600">99.98%</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">Avg latency: 42ms</span>
            </NeumorphicCard>
          </div>

          <div className="space-y-4">
            {products.map((p) => (
              <NeumorphicCard key={p.id} variant="convex" className="p-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-black px-2 py-0.5 rounded bg-ocean-light text-ocean font-mono">
                        SVC-ID: {p.id.slice(0, 8)}
                      </span>
                      <NeumorphicBadge variant="ocean" size="sm">
                        {p.stage}
                      </NeumorphicBadge>
                    </div>
                    <h3 className="text-sm font-black text-slate-dark">{p.name}</h3>
                    <p className="text-xs text-slate-muted">{p.description}</p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => alert(`Staging deployment initiated for ${p.name}`)}
                      className="px-3 py-1.5 rounded-xl bg-crimson text-white text-xs font-bold shadow-neo-button hover:bg-crimson-hover transition-colors flex items-center gap-1.5"
                    >
                      <Play className="w-3 h-3" />
                      Deploy to Staging
                    </button>
                    <button
                      onClick={() => alert(`OpenAPI Swagger documentation for ${p.name}`)}
                      className="px-3 py-1.5 rounded-xl bg-white text-slate-dark text-xs font-bold shadow-neo-button hover:bg-slate-50 transition-colors flex items-center gap-1.5"
                    >
                      <ExternalLink className="w-3 h-3 text-ocean" />
                      API Contracts
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-100 text-xs">
                  <div className="p-2.5 rounded-xl bg-[#E8EFF6] shadow-neo-inset">
                    <span className="text-[10px] font-bold text-slate-muted block">Runtime Stack</span>
                    <span className="font-bold text-slate-dark">FastAPI / Python 3.13</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#E8EFF6] shadow-neo-inset">
                    <span className="text-[10px] font-bold text-slate-muted block">Database Target</span>
                    <span className="font-bold text-slate-dark">SQLAlchemy / SQLite</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#E8EFF6] shadow-neo-inset">
                    <span className="text-[10px] font-bold text-slate-muted block">CI/CD Pipeline</span>
                    <span className="font-bold text-green-600">Passing (14/14 tests)</span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#E8EFF6] shadow-neo-inset">
                    <span className="text-[10px] font-bold text-slate-muted block">Target Launch</span>
                    <span className="font-bold text-crimson">
                      {p.target_launch_date ? new Date(p.target_launch_date).toLocaleDateString() : "Rolling"}
                    </span>
                  </div>
                </div>
              </NeumorphicCard>
            ))}
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 2: MARKETER WORKSPACE (GTM Launch Readiness & Commercialization)
          ========================================================================= */}
      {role === "marketer" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="md:col-span-2 space-y-4">
              <NeumorphicCard variant="convex" className="p-6">
                <h3 className="text-sm font-extrabold text-slate-dark mb-1">
                  Product Commercialization & Launch Hub
                </h3>
                <p className="text-xs text-slate-muted mb-4">
                  Track positioning statements, campaign deliverables, and go-to-market execution per initiative.
                </p>

                <div className="space-y-4">
                  {products.map((p) => (
                    <div
                      key={p.id}
                      className="p-4 rounded-xl bg-white shadow-neo-card-sm border border-white flex flex-col justify-between gap-3"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-[10px] font-black px-2 py-0.5 rounded bg-crimson-light text-crimson">
                              GTM Stage: {p.stage}
                            </span>
                          </div>
                          <h4 className="text-sm font-black text-slate-dark">{p.name}</h4>
                          <p className="text-xs text-slate-muted mt-0.5">{p.description}</p>
                        </div>
                        <span className="text-xs font-black text-ocean px-2 py-1 rounded-lg bg-sky-50 border border-sky-100">
                          {p.stage === "Launch" ? "92% Ready" : "68% In Progress"}
                        </span>
                      </div>

                      {/* GTM Checklist */}
                      <div className="pt-2 border-t border-slate-100 space-y-2 text-xs">
                        {[
                          { item: "Target Persona & Positioning Statement", done: true },
                          { item: "Self-Serve Pricing & Free Trial Funnel", done: p.stage !== "Ideation" },
                          { item: "Customer Announcement Email & Social Teasers", done: p.stage === "Launch" },
                          { item: "Sales Enablement Deck & Competitive Battlecard", done: true },
                        ].map((chk, idx) => (
                          <div key={idx} className="flex items-center justify-between text-[11px]">
                            <span className="font-semibold text-slate-dark flex items-center gap-2">
                              <CheckCircle2
                                className={`w-3.5 h-3.5 ${chk.done ? "text-green-600" : "text-slate-300"}`}
                              />
                              {chk.item}
                            </span>
                            <span className={`font-bold ${chk.done ? "text-green-600" : "text-slate-muted"}`}>
                              {chk.done ? "Complete" : "Pending"}
                            </span>
                          </div>
                        ))}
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
                  GTM Assets & Tooling
                </h3>
                <div className="space-y-3">
                  <button
                    onClick={() => alert("Product Launch PR Kit generated!")}
                    className="w-full p-3 rounded-xl bg-white shadow-neo-button text-xs font-bold text-slate-dark hover:border-crimson border border-transparent text-left flex items-center justify-between"
                  >
                    <span>Generate Press Release Kit</span>
                    <span className="text-crimson text-xs">→</span>
                  </button>
                  <button
                    onClick={() => alert("Social Media Launch copy generated!")}
                    className="w-full p-3 rounded-xl bg-white shadow-neo-button text-xs font-bold text-slate-dark hover:border-ocean border border-transparent text-left flex items-center justify-between"
                  >
                    <span>Draft LinkedIn / X Threads</span>
                    <span className="text-ocean text-xs">→</span>
                  </button>
                  <button
                    onClick={() => alert("Customer Case Study templates opened!")}
                    className="w-full p-3 rounded-xl bg-white shadow-neo-button text-xs font-bold text-slate-dark hover:border-crimson border border-transparent text-left flex items-center justify-between"
                  >
                    <span>Case Study Interview Guide</span>
                    <span className="text-crimson text-xs">→</span>
                  </button>
                </div>
              </NeumorphicCard>
            </div>
          </div>
        </div>
      )}

      {/* =========================================================================
          VIEW 3: EXECUTIVE WORKSPACE (Portfolio Investment & CapEx Governance)
          ========================================================================= */}
      {role === "executive" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-crimson">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Portfolio CapEx Invested
              </span>
              <span className="text-xl font-black text-slate-dark">$1,450,000</span>
              <span className="text-[10px] font-bold text-slate-muted block mt-1">3 active initiatives</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-ocean">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Target ARR Run-Rate
              </span>
              <span className="text-xl font-black text-ocean">$2,840,000</span>
              <span className="text-[10px] font-bold text-green-600 block mt-1">Blended IRR: 34.2%</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-green-500">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Commercial Stage
              </span>
              <span className="text-xl font-black text-green-600">1 Launched</span>
              <span className="text-[10px] font-bold text-slate-dark block mt-1">2 in Pre-Launch pipeline</span>
            </NeumorphicCard>

            <NeumorphicCard variant="flat" className="p-4 border-l-4 border-slate-400">
              <span className="text-[10px] font-black uppercase text-slate-muted block mb-1">
                Portfolio Risk Rating
              </span>
              <span className="text-xl font-black text-slate-dark">Low-Medium</span>
              <span className="text-[10px] font-bold text-ocean block mt-1">94.2% delivery health</span>
            </NeumorphicCard>
          </div>

          <NeumorphicCard variant="convex" className="p-6">
            <h3 className="text-sm font-extrabold text-slate-dark mb-1">
              Executive Initiative Governance Ledger
            </h3>
            <p className="text-xs text-slate-muted mb-4">
              Strategic oversight across all portfolio initiatives with capital allocation, target revenue, and stage gate velocity.
            </p>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-muted font-bold text-[10px] uppercase">
                    <th className="py-2.5 px-3">Product Initiative</th>
                    <th className="py-2.5 px-3">Stage Gate</th>
                    <th className="py-2.5 px-3">CapEx Budget</th>
                    <th className="py-2.5 px-3">Target ARR</th>
                    <th className="py-2.5 px-3">Payback Period</th>
                    <th className="py-2.5 px-3">Governance Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 font-medium">
                  {products.map((p, i) => (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-dark block">{p.name}</span>
                        <span className="text-[10px] text-slate-muted line-clamp-1">{p.description}</span>
                      </td>
                      <td className="py-3 px-3 font-semibold text-crimson">
                        {p.stage}
                      </td>
                      <td className="py-3 px-3 font-mono text-slate-dark">
                        ${(450 + i * 120)},000
                      </td>
                      <td className="py-3 px-3 font-mono font-bold text-ocean">
                        ${(920 + i * 310)},000
                      </td>
                      <td className="py-3 px-3 text-slate-dark">
                        {(7.2 + i * 0.8).toFixed(1)} months
                      </td>
                      <td className="py-3 px-3">
                        <span className="text-[10px] font-black px-2 py-0.5 rounded bg-green-100 text-green-700">
                          Approved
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
          VIEW 4: PRODUCT MANAGER WORKSPACE (Full Stage-Gate Kanban)
          ========================================================================= */}
      {role === "product_manager" && (
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 overflow-x-auto pb-4">
          {STAGES.map((stg) => {
            const stgProducts = products.filter((p) => p.stage === stg);
            return (
              <div key={stg} className="min-w-[200px] flex flex-col">
                <div className="flex items-center justify-between mb-3 px-2">
                  <span className="text-xs font-black text-slate-dark uppercase tracking-wider">
                    {stg}
                  </span>
                  <span className="w-5 h-5 rounded-full bg-crimson-light text-crimson text-[10px] font-bold flex items-center justify-center">
                    {stgProducts.length}
                  </span>
                </div>

                <div className="flex-1 p-2 rounded-2xl bg-[#E8EFF6] shadow-neo-inset min-h-[460px] space-y-3">
                  {stgProducts.map((p) => {
                    const currentIndex = STAGES.indexOf(p.stage);
                    const canMoveLeft = currentIndex > 0;
                    const canMoveRight = currentIndex < STAGES.length - 1;

                    return (
                      <motion.div
                        key={p.id}
                        whileHover={{ y: -2 }}
                        className="p-3.5 rounded-xl bg-white shadow-neo-card-sm border border-white flex flex-col justify-between"
                      >
                        <div>
                          <h4 className="text-xs font-bold text-slate-dark mb-1 leading-snug">
                            {p.name}
                          </h4>
                          <p className="text-[11px] text-slate-muted mb-3 line-clamp-3 leading-relaxed">
                            {p.description}
                          </p>

                          {p.target_launch_date && (
                            <div className="flex items-center gap-1.5 text-[10px] text-ocean font-bold mb-3">
                              <Calendar className="w-3 h-3" />
                              <span>{new Date(p.target_launch_date).toLocaleDateString()}</span>
                            </div>
                          )}
                        </div>

                        <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                          <div className="flex items-center gap-1">
                            <button
                              disabled={!canMoveLeft}
                              onClick={() => handleStageChange(p.id, STAGES[currentIndex - 1])}
                              className={`p-1 rounded-lg ${
                                canMoveLeft
                                  ? "bg-white shadow-neo-button text-slate-dark hover:text-crimson"
                                  : "text-slate-300 cursor-not-allowed"
                              }`}
                            >
                              <ArrowLeft className="w-3 h-3" />
                            </button>
                            <button
                              disabled={!canMoveRight}
                              onClick={() => handleStageChange(p.id, STAGES[currentIndex + 1])}
                              className={`p-1 rounded-lg ${
                                canMoveRight
                                  ? "bg-white shadow-neo-button text-slate-dark hover:text-crimson"
                                  : "text-slate-300 cursor-not-allowed"
                              }`}
                            >
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          </div>

                          <button
                            onClick={() => handleDelete(p.id)}
                            className="p-1 text-slate-muted hover:text-crimson transition-colors"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </motion.div>
                    );
                  })}
                  {stgProducts.length === 0 && (
                    <div className="h-28 flex items-center justify-center text-[11px] text-slate-muted border border-dashed border-slate-300/80 rounded-xl">
                      No initiatives
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Scaffold Initiative Modal */}
      <NeumorphicModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Scaffold New Product Initiative"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <NeumorphicInput
            label="Product Name"
            value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            placeholder="e.g. Synthetix Search Copilot"
            required
          />

          <div>
            <label className="text-xs font-bold text-slate-dark block mb-1">
              Description & Objectives
            </label>
            <textarea
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-[#E8EFF6] shadow-neo-inset border border-white text-xs text-slate-dark outline-none min-h-[90px]"
              placeholder="State target users, value proposition, and key metrics..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-dark block mb-1">Initial Stage</label>
              <select
                value={newProduct.stage}
                onChange={(e) => setNewProduct({ ...newProduct, stage: e.target.value })}
                className="w-full p-2 rounded-xl bg-[#E8EFF6] shadow-neo-inset text-xs font-bold text-slate-dark outline-none"
              >
                {STAGES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <NeumorphicInput
              label="Target Launch Date"
              type="date"
              value={newProduct.target_launch_date}
              onChange={(e) => setNewProduct({ ...newProduct, target_launch_date: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-4">
            <NeumorphicButton type="button" variant="default" onClick={() => setIsModalOpen(false)}>
              Cancel
            </NeumorphicButton>
            <NeumorphicButton type="submit" variant="danger">
              Create Initiative
            </NeumorphicButton>
          </div>
        </form>
      </NeumorphicModal>
    </div>
  );
}
