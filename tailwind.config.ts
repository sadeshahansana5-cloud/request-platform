import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        base: {
          light: "#F7F8FC",
          dark: "#07070C"
        },
        brand: {
          violet: "#7C5CFF",
          indigo: "#4C3BCF",
          cyan: "#38E8E1",
          magenta: "#FF4FD8",
          amber: "#FFB84C"
        },
        surface: {
          light: "rgba(255,255,255,0.6)",
          dark: "rgba(18,18,28,0.55)"
        }
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        body: ["var(--font-body)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"]
      },
      backgroundImage: {
        "aurora": "radial-gradient(60% 50% at 20% 10%, rgba(124,92,255,0.35) 0%, transparent 60%), radial-gradient(50% 40% at 85% 15%, rgba(56,232,225,0.28) 0%, transparent 60%), radial-gradient(60% 50% at 60% 90%, rgba(255,79,216,0.22) 0%, transparent 60%)",
        "glow-border": "linear-gradient(135deg, rgba(124,92,255,0.6), rgba(56,232,225,0.4))"
      },
      boxShadow: {
        glow: "0 0 0 1px rgba(124,92,255,0.25), 0 8px 30px -8px rgba(124,92,255,0.45)",
        "glow-cyan": "0 0 0 1px rgba(56,232,225,0.25), 0 8px 30px -8px rgba(56,232,225,0.45)"
      },
      borderRadius: {
        xl2: "1.25rem"
      },
      keyframes: {
        floaty: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-8px)" }
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" }
        }
      },
      animation: {
        floaty: "floaty 6s ease-in-out infinite",
        shimmer: "shimmer 3s linear infinite"
      }
    }
  },
  plugins: []
};

export default config;
