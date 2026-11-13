"use client";

import React, { useState, useEffect } from "react";
import { Plus, Layers, ArrowRight, ArrowLeft, Calendar, Trash2 } from "lucide-react";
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
      await loadProducts();
      await refreshProducts();
    } catch (err) {
      alert("Error updating stage: " + err);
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
        target_launch_date: newProduct.target_launch_date ? new Date(newProduct.target_launch_date).toISOString() : null,
      });
      setIsModalOpen(false);
      setNewProduct({ name: "", description: "", stage: "Ideation", target_launch_date: "" });
      await loadProducts();
      await refreshProducts();
    } catch (err) {
      alert("Failed to create product: " + err);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      await productsApi.delete(id);
      await loadProducts();
      await refreshProducts();
    } catch (err) {
      alert("Failed to delete: " + err);
    }
  };

  const canEdit = role === "product_manager" || role === "executive";

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-slate-dark tracking-tight flex items-center gap-2">
            <Layers className="w-6 h-6 text-ocean" />
            Product Lifecycle Governance
          </h2>
          <p className="text-xs text-slate-muted">
            Manage stage-gate development transitions from discovery to enterprise deployment.
          </p>
        </div>

        {canEdit && (
          <NeumorphicButton variant="primary" onClick={() => setIsModalOpen(true)}>
            <Plus className="w-4 h-4" />
            New Product Initiative
          </NeumorphicButton>
        )}
      </div>

      {/* Stage-Gate Pipeline Columns */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {STAGES.map((stage) => {
          const stageProducts = products.filter((p) => p.stage === stage);
          const stageIdx = STAGES.indexOf(stage);

          return (
            <div key={stage} className="flex flex-col">
              {/* Column Header */}
              <div className="p-3 mb-3 rounded-2xl bg-[#F0F4F8] shadow-neo-button border border-white/80 flex items-center justify-between">
                <span className="text-xs font-bold text-slate-dark">{stage}</span>
                <span className="px-2 py-0.5 text-[10px] rounded-lg font-bold bg-white text-ocean shadow-sm">
                  {stageProducts.length}
                </span>
              </div>

              {/* Cards Container */}
              <div className="space-y-3 flex-1 min-h-[350px] p-2 rounded-2xl bg-[#E8EFF6] shadow-neo-inset">
                {stageProducts.map((p) => (
                  <NeumorphicCard
                    key={p.id}
                    variant="flat"
                    className="p-4 flex flex-col justify-between group hover:border-ocean/40"
                  >
                    <div>
                      <h4 className="text-xs font-bold text-slate-dark mb-1 leading-snug">
                        {p.name}
                      </h4>
                      <p className="text-[11px] text-slate-muted mb-3 line-clamp-3">
                        {p.description}
                      </p>

                      <div className="flex items-center gap-2 text-[10px] text-slate-muted font-medium mb-3">
                        <Calendar className="w-3.5 h-3.5 text-ocean" />
                        <span>
                          {p.target_launch_date
                            ? new Date(p.target_launch_date).toLocaleDateString()
                            : "Target Q4"}
                        </span>
                      </div>
                    </div>

                    {/* Stage Transition Arrows & Delete */}
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/60 mt-2">
                      <div className="flex items-center gap-1">
                        {stageIdx > 0 && canEdit && (
                          <button
                            onClick={() => handleStageChange(p.id, STAGES[stageIdx - 1])}
                            title={`Move to ${STAGES[stageIdx - 1]}`}
                            className="p-1 rounded-lg hover:bg-white text-slate-muted hover:text-slate-dark"
                          >
                            <ArrowLeft className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {stageIdx < STAGES.length - 1 && canEdit && (
                          <button
                            onClick={() => handleStageChange(p.id, STAGES[stageIdx + 1])}
                            title={`Advance to ${STAGES[stageIdx + 1]}`}
                            className="p-1 rounded-lg hover:bg-white text-slate-muted hover:text-ocean"
                          >
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      {canEdit && (
                        <button
                          onClick={() => handleDelete(p.id)}
                          title="Delete Product"
                          className="p-1 rounded-lg hover:bg-crimson-light text-slate-muted hover:text-crimson"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </NeumorphicCard>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create Product Modal */}
      <NeumorphicModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Scaffold New Product Initiative"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <NeumorphicInput
            label="Product Name"
            placeholder="e.g. OmniMetrics Analytics"
            value={newProduct.name}
            onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
            required
          />

          <div>
            <label className="block text-xs font-semibold text-slate-muted mb-2 uppercase tracking-wide">
              Product Description & Objectives
            </label>
            <textarea
              className="w-full px-4 py-2.5 rounded-xl bg-[#E8EFF6] text-slate-dark shadow-neo-inset border border-white/60 outline-none text-xs"
              rows={3}
              placeholder="State key user personas, target market, and strategic goals..."
              value={newProduct.description}
              onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-muted mb-2 uppercase tracking-wide">
                Initial Stage
              </label>
              <div className="p-1 rounded-xl bg-[#E8EFF6] shadow-neo-inset border border-white/60">
                <select
                  value={newProduct.stage}
                  onChange={(e) => setNewProduct({ ...newProduct, stage: e.target.value })}
                  className="w-full bg-transparent text-xs font-semibold text-slate-dark outline-none p-1.5 cursor-pointer"
                >
                  {STAGES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <NeumorphicInput
              type="date"
              label="Target Launch Date"
              value={newProduct.target_launch_date}
              onChange={(e) => setNewProduct({ ...newProduct, target_launch_date: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <NeumorphicButton type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </NeumorphicButton>
            <NeumorphicButton type="submit" variant="primary">
              Initialize Product
            </NeumorphicButton>
          </div>
        </form>
      </NeumorphicModal>
    </div>
  );
}
