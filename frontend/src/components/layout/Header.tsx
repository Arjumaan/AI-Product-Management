"use client";

import React from "react";
import { UserCheck, Shield, LogOut, Lock } from "lucide-react";
import { useAuth, UserRole } from "@/lib/auth-context";
import { NeumorphicButton } from "../ui/NeumorphicButton";

const ROLE_LABELS: Record<UserRole, { label: string; color: string }> = {
  product_manager: { label: "Product Manager", color: "text-crimson bg-crimson-light" },
  developer: { label: "Developer", color: "text-ocean bg-ocean-light" },
  marketer: { label: "Marketer", color: "text-crimson bg-crimson-light" },
  executive: { label: "Executive", color: "text-ocean bg-ocean-light" },
};

export const Header: React.FC = () => {
  const { user, role, logout } = useAuth();
  const activeRole = ROLE_LABELS[role] || ROLE_LABELS.product_manager;

  return (
    <header className="h-20 bg-[#F0F4F8] border-b border-white/60 px-8 flex items-center justify-between select-none">
      {/* Strict RBAC Role Badge (Locked to Authenticated Session) */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-muted">
          <Shield className="w-4 h-4 text-crimson" />
          <span>Active RBAC Role:</span>
        </div>
        <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-2xl bg-[#F0F4F8] shadow-neo-card-sm border border-white/90">
          <Lock className="w-3.5 h-3.5 text-slate-muted" />
          <span className={`text-xs font-black px-2 py-0.5 rounded-lg ${activeRole.color}`}>
            {activeRole.label}
          </span>
        </div>
        <span className="hidden md:inline text-[11px] text-slate-muted font-medium">
          Permissions scoped to your authenticated role
        </span>
      </div>

      {/* User Info & Email Verification Pill */}
      <div className="flex items-center gap-4">
        {/* Verification Status */}
        <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#F0F4F8] shadow-neo-card-sm border border-white/80 text-xs">
          <UserCheck className="w-3.5 h-3.5 text-emerald-600" />
          <span className="font-semibold text-slate-dark text-[11px]">Email Verified</span>
        </div>

        {/* User Profile */}
        <div className="flex items-center gap-3 pl-2 border-l border-slate-300/60">
          <div className="text-right">
            <p className="text-xs font-extrabold text-slate-dark leading-tight flex items-center justify-end gap-1">
              <span>{user?.full_name || "Sarah Chen"}</span>
              <span className="w-1.5 h-1.5 rounded-full bg-crimson" />
            </p>
            <p className="text-[10px] text-slate-muted leading-tight">
              {user?.email || "pm@aiproduct.io"}
            </p>
          </div>
          <img
            src={user?.avatar_url || "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150"}
            alt="Profile"
            className="w-9 h-9 rounded-xl object-cover shadow-neo-card-sm border border-white/90"
          />
          <NeumorphicButton
            size="sm"
            variant="ghost"
            onClick={logout}
            title="Sign Out"
            className="p-2 text-slate-muted hover:text-crimson"
          >
            <LogOut className="w-4 h-4" />
          </NeumorphicButton>
        </div>
      </div>
    </header>
  );
};
