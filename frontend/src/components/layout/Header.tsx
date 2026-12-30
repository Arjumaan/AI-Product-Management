"use client";

import React from "react";
import { UserCheck, Shield, LogOut, Sparkles } from "lucide-react";
import { useAuth, UserRole } from "@/lib/auth-context";
import { NeumorphicButton } from "../ui/NeumorphicButton";

export const Header: React.FC = () => {
  const { user, role, switchRole, logout } = useAuth();

  const roleOptions: { role: UserRole; label: string; color: "crimson" | "ocean" }[] = [
    { role: "product_manager", label: "Product Manager", color: "crimson" },
    { role: "developer", label: "Developer", color: "ocean" },
    { role: "marketer", label: "Marketer", color: "crimson" },
    { role: "executive", label: "Executive", color: "ocean" },
  ];

  return (
    <header className="h-20 bg-[#F0F4F8] border-b border-white/60 px-8 flex items-center justify-between select-none">
      {/* Switch Role */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-muted mr-1">
          <Shield className="w-4 h-4 text-crimson" />
          <span>Role:</span>
        </div>
        <div className="flex items-center gap-1.5 bg-[#E8EFF6] p-1.5 rounded-2xl shadow-neo-inset">
          {roleOptions.map((opt) => {
            const isActive = role === opt.role;
            const activeColor = opt.color === "crimson" 
              ? "bg-[#F0F4F8] text-crimson shadow-neo-button border border-white/90" 
              : "bg-[#F0F4F8] text-ocean shadow-neo-button border border-white/90";

            return (
              <button
                key={opt.role}
                onClick={() => switchRole(opt.role)}
                type="button"
                className={`px-3 py-1.5 text-xs font-extrabold rounded-xl transition-all duration-200 ${
                  isActive
                    ? activeColor
                    : "text-slate-muted hover:text-slate-dark bg-transparent"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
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
