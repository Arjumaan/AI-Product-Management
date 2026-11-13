import React from "react";
import { cn } from "@/lib/utils";

interface NeumorphicInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export const NeumorphicInput = React.forwardRef<HTMLInputElement, NeumorphicInputProps>(
  ({ className, label, error, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-semibold text-slate-muted mb-2 tracking-wide uppercase">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={cn(
            "w-full px-4 py-2.5 rounded-xl bg-[#E8EFF6] text-slate-dark placeholder-slate-400",
            "shadow-neo-inset border border-white/60 outline-none transition-all duration-200",
            "focus:border-ocean focus:ring-1 focus:ring-ocean/40",
            error && "border-crimson focus:border-crimson focus:ring-crimson/40",
            className
          )}
          {...props}
        />
        {error && <p className="text-xs text-crimson mt-1 font-medium">{error}</p>}
      </div>
    );
  }
);

NeumorphicInput.displayName = "NeumorphicInput";
