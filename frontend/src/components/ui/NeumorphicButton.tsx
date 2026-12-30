import React from "react";
import { cn } from "@/lib/utils";

interface NeumorphicButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "danger" | "ghost" | "inset";
  size?: "sm" | "md" | "lg";
  isActive?: boolean;
  loading?: boolean;
}

export const NeumorphicButton: React.FC<NeumorphicButtonProps> = ({
  children,
  className,
  variant = "default",
  size = "md",
  isActive = false,
  loading = false,
  disabled,
  ...props
}) => {
  const sizeStyles = {
    sm: "px-3 py-1.5 text-xs rounded-xl",
    md: "px-4 py-2.5 text-sm rounded-xl font-medium",
    lg: "px-6 py-3 text-base rounded-2xl font-semibold",
  };

  const baseStyles = "inline-flex items-center justify-center gap-2 transition-all duration-200 outline-none select-none disabled:opacity-50 disabled:cursor-not-allowed";

  let variantStyles = "";
  if (isActive || variant === "inset") {
    variantStyles = "shadow-neo-pressed bg-[#E6EDF5] text-ocean border-none";
  } else {
    switch (variant) {
      case "primary":
        // Ocean Blue tactile highlight
        variantStyles = "bg-[#0077B6] text-white shadow-neo-ocean hover:bg-[#0096C7] active:shadow-inner border border-sky-400/40";
        break;
      case "danger":
        // Crimson Red tactile highlight
        variantStyles = "bg-[#DC2626] text-white shadow-neo-crimson hover:bg-[#EF4444] active:shadow-inner border border-red-400/40";
        break;
      case "ghost":
        variantStyles = "bg-transparent hover:bg-white/40 text-slate-neo";
        break;
      default:
        // Pure White / Off-white tactile convex surface
        variantStyles = "bg-[#F0F4F8] text-slate-dark shadow-neo-button hover:shadow-neo-button-hover active:shadow-neo-pressed border border-white/80";
        break;
    }
  }

  return (
    <button
      className={cn(baseStyles, sizeStyles[size], variantStyles, className)}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" />
      )}
      {children}
    </button>
  );
};
