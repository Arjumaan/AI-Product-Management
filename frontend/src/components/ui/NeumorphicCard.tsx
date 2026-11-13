import React from "react";
import { cn } from "@/lib/utils";

interface NeumorphicCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "flat" | "convex" | "inset" | "pressed";
  hoverEffect?: boolean;
}

export const NeumorphicCard: React.FC<NeumorphicCardProps> = ({
  children,
  className,
  variant = "flat",
  hoverEffect = false,
  ...props
}) => {
  const variantStyles = {
    flat: "shadow-neo-flat bg-[#F0F4F8] border border-white/60",
    convex: "shadow-neo-convex bg-[#F0F4F8] border border-white/80",
    inset: "shadow-neo-inset bg-[#E8EFF6]",
    pressed: "shadow-neo-pressed bg-[#E8EFF6]",
  };

  return (
    <div
      className={cn(
        "rounded-2xl p-6 transition-all duration-200",
        variantStyles[variant],
        hoverEffect && "hover:-translate-y-0.5 hover:shadow-lg cursor-pointer",
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};
