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
  Trello,
  Sparkles,
  Briefcase,
  Code2,
  Megaphone,
  UserCheck,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth, UserRole } from "@/lib/auth-context";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
}

const roleNavItems: Record<UserRole, NavItem[]> = {
  product_manager: [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      label: "AI Brain",
      href: "/ai-brain",
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      label: "Products",
      href: "/products",
      icon: <Layers className="w-4 h-4" />,
    },
    {
      label: "Roadmap",
      href: "/roadmap",
      icon: <Milestone className="w-4 h-4" />,
    },
    {
      label: "Feedback",
      href: "/feedback",
      icon: <MessageSquareText className="w-4 h-4" />,
    },
    {
      label: "Competitors",
      href: "/market",
      icon: <TrendingUp className="w-4 h-4" />,
    },
    {
      label: "Analytics",
      href: "/analytics",
      icon: <LineChart className="w-4 h-4" />,
    },
    {
      label: "Trello Sync",
      href: "/settings",
      icon: <Trello className="w-4 h-4" />,
    },
  ],
  developer: [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      label: "AI Brain",
      href: "/ai-brain",
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      label: "Sprint Tasks",
      href: "/roadmap",
      icon: <Milestone className="w-4 h-4" />,
    },
    {
      label: "Bug Tracker",
      href: "/feedback",
      icon: <MessageSquareText className="w-4 h-4" />,
    },
    {
      label: "Services & APIs",
      href: "/products",
      icon: <Layers className="w-4 h-4" />,
    },
    {
      label: "Performance",
      href: "/analytics",
      icon: <LineChart className="w-4 h-4" />,
    },
    {
      label: "Trello Sync",
      href: "/settings",
      icon: <Trello className="w-4 h-4" />,
    },
  ],
  marketer: [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      label: "AI Brain",
      href: "/ai-brain",
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      label: "Customer Feedback",
      href: "/feedback",
      icon: <MessageSquareText className="w-4 h-4" />,
    },
    {
      label: "Competitors",
      href: "/market",
      icon: <TrendingUp className="w-4 h-4" />,
    },
    {
      label: "Product Launches",
      href: "/products",
      icon: <Layers className="w-4 h-4" />,
    },
    {
      label: "Customer Value",
      href: "/roadmap",
      icon: <Milestone className="w-4 h-4" />,
    },
    {
      label: "Growth Analytics",
      href: "/analytics",
      icon: <LineChart className="w-4 h-4" />,
    },
  ],
  executive: [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: <LayoutDashboard className="w-4 h-4" />,
    },
    {
      label: "AI Brain",
      href: "/ai-brain",
      icon: <Sparkles className="w-4 h-4" />,
    },
    {
      label: "Revenue Forecast",
      href: "/analytics",
      icon: <LineChart className="w-4 h-4" />,
    },
    {
      label: "Product Portfolio",
      href: "/products",
      icon: <Layers className="w-4 h-4" />,
    },
    {
      label: "Key Milestones",
      href: "/roadmap",
      icon: <Milestone className="w-4 h-4" />,
    },
    {
      label: "Customer Retention",
      href: "/feedback",
      icon: <MessageSquareText className="w-4 h-4" />,
    },
  ],
};

const roleMeta: Record<
  UserRole,
  { name: string; title: string; icon: React.ReactNode; color: string }
> = {
  product_manager: {
    name: "Sarah Chen",
    title: "Product Manager",
    icon: <Briefcase className="w-3.5 h-3.5 text-crimson" />,
    color: "crimson",
  },
  developer: {
    name: "Alex Rivera",
    title: "Developer",
    icon: <Code2 className="w-3.5 h-3.5 text-ocean" />,
    color: "ocean",
  },
  marketer: {
    name: "Elena Rostova",
    title: "Marketer",
    icon: <Megaphone className="w-3.5 h-3.5 text-crimson" />,
    color: "crimson",
  },
  executive: {
    name: "Marcus Vance",
    title: "Executive",
    icon: <UserCheck className="w-3.5 h-3.5 text-ocean" />,
    color: "ocean",
  },
};

export const Sidebar: React.FC = () => {
  const pathname = usePathname();
  const { role, products, selectedProductId, setSelectedProductId } = useAuth();
  const currentNav = roleNavItems[role] || roleNavItems.product_manager;
  const currentMeta = roleMeta[role] || roleMeta.product_manager;

  return (
    <aside className="w-64 bg-[#F0F4F8] min-h-screen p-5 flex flex-col justify-between border-r border-white/60 select-none">
      <div>
        {/* Brand Header with Pure White surface + Crimson Red + Ocean Blue */}
        <div className="flex items-center gap-3 px-2 py-4 mb-6">
          <div className="w-11 h-11 rounded-2xl bg-white shadow-neo-button flex items-center justify-center border border-white">
            <Sparkles className="w-6 h-6 text-crimson fill-crimson/20" />
          </div>
          <div>
            <h1 className="font-black text-slate-dark text-lg tracking-tight flex items-center gap-1">
              <span className="text-crimson">Omni</span>
              <span className="text-ocean">AI</span>
              <span className="w-2 h-2 rounded-full bg-crimson inline-block animate-pulse" />
            </h1>
            <p className="text-[10px] uppercase font-extrabold text-slate-muted tracking-wider">
              Product Management
            </p>
          </div>
        </div>

        {/* Product Switcher */}
        {products.length > 0 && (
          <div className="mb-6 px-1">
            <label className="text-[10px] uppercase font-extrabold text-slate-muted tracking-wider block mb-1.5 flex items-center justify-between">
              <span>Active Product</span>
              <span className="text-crimson font-black">• Selected</span>
            </label>
            <div className="p-1 rounded-xl bg-[#E8EFF6] shadow-neo-inset border border-white/60">
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full bg-transparent text-xs font-bold text-slate-dark outline-none py-1.5 px-2 cursor-pointer"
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

        {/* Section Label */}
        <div className="px-2 mb-2 flex items-center justify-between">
          <span className="text-[10px] font-black uppercase text-slate-muted tracking-wider">
            Menu
          </span>
        </div>

        {/* Dynamic Clean Navigation Items */}
        <nav className="space-y-1.5">
          {currentNav.map((item) => {
            const isActive =
              pathname === item.href ||
              (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link
                key={item.href + item.label}
                href={item.href}
                className={cn(
                  "flex items-center px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200",
                  isActive
                    ? "bg-[#E6EDF5] text-crimson shadow-neo-pressed border border-white/40"
                    : "text-slate-neo hover:text-slate-dark hover:bg-white/60 active:shadow-neo-pressed"
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(isActive ? "text-crimson" : "text-slate-muted")}
                  >
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Role Profile Footer */}
      <div className="p-3.5 rounded-2xl bg-white shadow-neo-card-sm border border-white/90">
        <div className="flex items-center justify-between mb-1.5">
          <div className="flex items-center gap-2">
            {currentMeta.icon}
            <span className="text-xs font-black text-slate-dark">
              {currentMeta.name}
            </span>
          </div>
          <span
            className={cn(
              "text-[9px] px-2 py-0.5 rounded-md font-black uppercase",
              currentMeta.color === "crimson"
                ? "bg-crimson-light text-crimson"
                : "bg-ocean-light text-ocean"
            )}
          >
            {currentMeta.title}
          </span>
        </div>
        <p className="text-[10px] text-slate-muted font-medium">
          Logged in workspace
        </p>
      </div>
    </aside>
  );
};
