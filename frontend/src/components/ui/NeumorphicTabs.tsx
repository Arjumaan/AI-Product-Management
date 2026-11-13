import React from "react";
import { cn } from "@/lib/utils";

interface TabItem {
  id: string;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

interface NeumorphicTabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (id: string) => void;
  className?: string;
}

export const NeumorphicTabs: React.FC<NeumorphicTabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className,
}) => {
  return (
    <div className={cn("inline-flex p-1.5 rounded-2xl bg-[#E8EFF6] shadow-neo-inset gap-1", className)}>
      {tabs.map((tab) => {
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onChange(tab.id)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-xl transition-all duration-200 outline-none select-none",
              isActive
                ? "bg-[#F0F4F8] text-ocean shadow-neo-button border border-white/80"
                : "text-slate-muted hover:text-slate-dark bg-transparent"
            )}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={cn(
                  "px-1.5 py-0.5 text-[10px] rounded-md font-bold",
                  isActive ? "bg-ocean-light text-ocean" : "bg-white/60 text-slate-muted"
                )}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};
