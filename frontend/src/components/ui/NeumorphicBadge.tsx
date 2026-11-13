import React from "react";
import { cn } from "@/lib/utils";

interface NeumorphicBadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "ocean" | "crimson" | "neutral" | "success" | "warning";
  size?: "sm" | "md";
}

export const NeumorphicBadge: React.FC<NeumorphicBadgeProps> = ({
  children,
  className,
  variant = "neutral",
  size = "md",
  ...props
}) => {
  const sizeStyles = {
    sm: "px-2.5 py-0.5 text-xs font-medium rounded-lg",
    md: "px-3 py-1 text-xs font-semibold rounded-xl",
  };

  const variantStyles = {
    neutral: "bg-[#F0F4F8] text-slate-dark shadow-neo-card-sm border border-white/80",
    ocean: "bg-ocean-light text-ocean shadow-neo-card-sm border border-ocean/30",
    crimson: "bg-crimson-light text-crimson shadow-neo-card-sm border border-crimson/30",
    success: "bg-emerald-50 text-emerald-600 shadow-neo-card-sm border border-emerald-300/40",
    warning: "bg-amber-50 text-amber-700 shadow-neo-card-sm border border-amber-300/40",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 transition-all select-none",
        sizeStyles[size],
        variantStyles[variant],
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
};
