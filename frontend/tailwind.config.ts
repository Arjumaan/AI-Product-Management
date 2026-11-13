import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        canvas: {
          DEFAULT: "#F0F4F8",
          subtle: "#E6ECF4",
          card: "#F0F4F8"
        },
        ocean: {
          DEFAULT: "#0077B6",
          dark: "#023E8A",
          hover: "#0096C7",
          light: "#E0F2FE",
          glow: "rgba(0, 119, 182, 0.25)"
        },
        crimson: {
          DEFAULT: "#DC2626",
          dark: "#B91C1C",
          hover: "#EF4444",
          light: "#FEE2E2",
          glow: "rgba(220, 38, 38, 0.25)"
        },
        slate: {
          neo: "#475569",
          muted: "#64748B",
          dark: "#1E293B"
        }
      },
      boxShadow: {
        "neo-flat": "8px 8px 18px rgba(163, 177, 198, 0.45), -8px -8px 18px rgba(255, 255, 255, 0.95)",
        "neo-convex": "6px 6px 14px rgba(163, 177, 198, 0.4), -6px -6px 14px rgba(255, 255, 255, 0.95)",
        "neo-button": "5px 5px 12px rgba(163, 177, 198, 0.4), -5px -5px 12px rgba(255, 255, 255, 0.95)",
        "neo-button-hover": "3px 3px 8px rgba(163, 177, 198, 0.45), -3px -3px 8px rgba(255, 255, 255, 0.95)",
        "neo-pressed": "inset 3px 3px 6px rgba(163, 177, 198, 0.45), inset -3px -3px 6px rgba(255, 255, 255, 0.9)",
        "neo-inset": "inset 4px 4px 8px rgba(163, 177, 198, 0.4), inset -4px -4px 8px rgba(255, 255, 255, 0.9)",
        "neo-card-sm": "4px 4px 10px rgba(163, 177, 198, 0.35), -4px -4px 10px rgba(255, 255, 255, 0.9)",
        "neo-ocean": "0 8px 20px rgba(0, 119, 182, 0.35)",
        "neo-crimson": "0 8px 20px rgba(220, 38, 38, 0.35)"
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
        "4xl": "2rem"
      }
    },
  },
  plugins: [],
};
export default config;
