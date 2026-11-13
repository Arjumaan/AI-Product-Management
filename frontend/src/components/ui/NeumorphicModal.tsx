import React, { useEffect } from "react";
import { X } from "lucide-react";
import { NeumorphicCard } from "./NeumorphicCard";
import { NeumorphicButton } from "./NeumorphicButton";

interface NeumorphicModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  maxWidth?: string;
}

export const NeumorphicModal: React.FC<NeumorphicModalProps> = ({
  isOpen,
  onClose,
  title,
  children,
  maxWidth = "max-w-xl",
}) => {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/30 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`w-full ${maxWidth}`}>
        <NeumorphicCard variant="convex" className="relative p-6 sm:p-8 max-h-[90vh] overflow-y-auto">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-200/60">
            <h3 className="text-lg font-bold text-slate-dark tracking-tight">{title}</h3>
            <NeumorphicButton
              size="sm"
              variant="default"
              onClick={onClose}
              className="p-1.5 rounded-full"
            >
              <X className="w-4 h-4 text-slate-muted" />
            </NeumorphicButton>
          </div>
          <div>{children}</div>
        </NeumorphicCard>
      </div>
    </div>
  );
};
