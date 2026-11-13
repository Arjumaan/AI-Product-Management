"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Layers,
  Milestone,
  MessageSquareText,
  TrendingUp,
  LineChart,
  Settings2,
  Sparkles,
  ShieldCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth, UserRole } from "@/lib/auth-context";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  allowedRoles?: UserRole[];
}

const navItems: NavItem[] = [
  {
    label: "Overview",
    href: "/dashboard",
    icon: <LayoutDashboard className="w-4 h-4" />,
  },
  {
    label: "Products & Lifecycle",
    href: "/products",
    icon: <Layers className="w-4 h-4" />,
  },
  {
    label: "AI Roadmap & RICE",
    href: "/roadmap",
    icon: <Milestone className="w-4 h-4" />,
  },
  {
    label: "Customer Sentiment",
    href: "/feedback",
    icon: <MessageSquareText className="w-4 h-4" />,
  },
  {
    label: "Market & SWOT",
    href: "/market",
    icon: <TrendingUp className="w-4 h-4" />,
  },
  {
    label: "Predictive Analytics",
    href: "/analytics",
    icon: <LineChart className="w-4 h-4" />,
  },
  {
    label: "Integrations & Sync",
    href: "/settings",
    icon: <Settings2 className="w-4 h-4" />,
  },
];

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { role, products, selectedProductId, setSelectedProductId } = useAuth();

  return (
    <aside className="w-64 bg-[#F0F4F8] min-h-screen p-5 flex flex-col justify-between border-r border-white/60 select-none">
      <div>
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-2 py-4 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-[#F0F4F8] shadow-neo-button flex items-center justify-center border border-white/80">
            <Sparkles className="w-5 h-5 text-ocean fill-ocean/20" />
          </div>
          <div>
            <h1 className="font-extrabold text-slate-dark text-base tracking-tight flex items-center gap-1.5">
              Omni<span className="text-ocean">AI</span>
              <span className="w-1.5 h-1.5 rounded-full bg-crimson inline-block animate-pulse" />
            </h1>
            <p className="text-[10px] uppercase font-bold text-slate-muted tracking-wider">
              Product Intelligence
            </p>
          </div>
        </div>

        {/* Product Switcher */}
        {products.length > 0 && (
          <div className="mb-6 px-1">
            <label className="text-[10px] uppercase font-bold text-slate-muted tracking-wider block mb-1.5">
              Active Initiative
            </label>
            <div className="p-1 rounded-xl bg-[#E8EFF6] shadow-neo-inset border border-white/60">
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full bg-transparent text-xs font-semibold text-slate-dark outline-none py-1.5 px-2 cursor-pointer"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id} className="bg-white text-slate-dark">
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Navigation Items */}
        <nav className="space-y-2">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all duration-200",
                  isActive
                    ? "bg-[#E6EDF5] text-ocean shadow-neo-pressed"
                    : "text-slate-neo hover:text-slate-dark hover:bg-white/50 active:shadow-neo-pressed"
                )}
              >
                <span className={cn(isActive ? "text-ocean" : "text-slate-muted")}>
                  {item.icon}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Role Indicator Footer */}
      <div className="p-3.5 rounded-2xl bg-[#F0F4F8] shadow-neo-card-sm border border-white/80">
        <div className="flex items-center gap-2 mb-1.5">
          <ShieldCheck className="w-4 h-4 text-emerald-600" />
          <span className="text-[11px] font-bold text-slate-dark">Role Active</span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold capitalize text-ocean">
            {role.replace("_", " ")}
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-md font-bold bg-white text-slate-muted border border-white/80 shadow-sm">
            RBAC Guard
          </span>
        </div>
      </div>
    </aside>
  );
};
