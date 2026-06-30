import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Near-black instrument-panel base
        ink: {
          900: "#05060a",
          800: "#0a0c12",
          700: "#0f121b",
          600: "#161a26",
          500: "#1e2332",
          400: "#2a3042"
        },
        // Signal accent — electric mint, used with restraint
        signal: {
          DEFAULT: "#5eead4",
          dim: "#2dd4bf",
          glow: "#99f6e4"
        },
        // P&L semantics
        up: "#34d399",
        down: "#fb5b6b",
        muted: "#7c869c",
        line: "#222838"
      },
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"]
      },
      borderRadius: {
        xl: "14px",
        "2xl": "18px"
      },
      boxShadow: {
        panel: "0 1px 0 rgba(255,255,255,0.03) inset, 0 12px 40px -12px rgba(0,0,0,0.7)",
        glow: "0 0 0 1px rgba(94,234,212,0.25), 0 0 28px -6px rgba(94,234,212,0.35)"
      },
      keyframes: {
        pulseLine: {
          "0%,100%": { opacity: "0.35" },
          "50%": { opacity: "1" }
        }
      },
      animation: {
        pulseLine: "pulseLine 2.4s ease-in-out infinite"
      }
    }
  },
  plugins: []
};

export default config;
