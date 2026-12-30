"use client";

import React, { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { AlertCircle, Eye, EyeOff } from "lucide-react";

interface NeumorphicInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  autoValidate?: boolean;
}

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export const NeumorphicInput = React.forwardRef<HTMLInputElement, NeumorphicInputProps>(
  ({ className, label, error, type, value, onChange, onBlur, autoValidate = true, required, ...props }, ref) => {
    const [touched, setTouched] = useState(false);
    const [internalError, setInternalError] = useState<string | null>(null);
    const [showPassword, setShowPassword] = useState(false);

    const isPasswordField = type === "password";
    const effectiveType = isPasswordField && showPassword ? "text" : type;

    const validateValue = (val: string) => {
      if (!autoValidate) return;

      if (type === "email") {
        if (!val || val.trim() === "") {
          if (required) {
            setInternalError("Enter a proper mail ID");
          } else {
            setInternalError(null);
          }
        } else if (!EMAIL_REGEX.test(val.trim())) {
          setInternalError("Enter a proper mail ID (e.g. name@company.com)");
        } else {
          setInternalError(null);
        }
      } else if (type === "password") {
        if (!val || val.trim() === "") {
          if (required) {
            setInternalError("Password is required");
          } else {
            setInternalError(null);
          }
        } else if (val.length < 6) {
          setInternalError("Password must be at least 6 characters");
        } else {
          setInternalError(null);
        }
      }
    };

    // Re-validate if value changes from outside (e.g. quick demo fill)
    useEffect(() => {
      if (value !== undefined) {
        validateValue(String(value));
      }
    }, [value, type]);

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setTouched(true);
      validateValue(e.target.value);
      if (onBlur) onBlur(e);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setTouched(true);
      validateValue(e.target.value);
      if (onChange) onChange(e);
    };

    const displayError = error || (touched ? internalError : null);

    return (
      <div className="w-full">
        {label && (
          <label className="block text-xs font-semibold text-slate-muted mb-1.5 tracking-wide uppercase">
            {label}
            {required && <span className="text-crimson ml-1">*</span>}
          </label>
        )}
        <div className="relative w-full">
          <input
            ref={ref}
            type={effectiveType}
            value={value}
            onChange={handleChange}
            onBlur={handleBlur}
            className={cn(
              "w-full px-4 py-2.5 rounded-xl bg-[#E8EFF6] text-slate-dark placeholder-slate-400",
              "shadow-neo-inset border border-white/60 outline-none transition-all duration-200",
              "focus:border-ocean focus:ring-1 focus:ring-ocean/40",
              isPasswordField && "pr-11",
              displayError && "border-crimson focus:border-crimson focus:ring-crimson/40 bg-red-50/30",
              className
            )}
            required={required}
            {...props}
          />
          {isPasswordField && (
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword((prev) => !prev)}
              title={showPassword ? "Hide password" : "Show password"}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-ocean active:scale-95 transition-colors p-1 flex items-center justify-center cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4 text-ocean" />
              ) : (
                <Eye className="w-4 h-4 text-slate-400 hover:text-slate-600" />
              )}
            </button>
          )}
        </div>
        {displayError && (
          <p className="text-xs text-crimson mt-1.5 font-bold flex items-center gap-1.5 animate-in fade-in duration-150">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
            <span>{displayError}</span>
          </p>
        )}
      </div>
    );
  }
);

NeumorphicInput.displayName = "NeumorphicInput";
