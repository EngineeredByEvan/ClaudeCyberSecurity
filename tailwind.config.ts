import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./content/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        bg: {
          base: "#0a0e14",
          surface: "#11161d",
          elevated: "#1a2028",
        },
        border: {
          DEFAULT: "#2a3340",
          strong: "#3a4555",
        },
        cyber: {
          green: "#00ff9c",
          red: "#ff4d6d",
          blue: "#5cc8ff",
          amber: "#ffb454",
        },
        ink: {
          DEFAULT: "#e6edf3",
          muted: "#8b949e",
          dim: "#5b6470",
        },
      },
      fontFamily: {
        sans: ["ui-sans-serif", "system-ui", "Inter", "sans-serif"],
        mono: ["ui-monospace", "SFMono-Regular", "JetBrains Mono", "monospace"],
      },
      letterSpacing: {
        ops: "0.12em",
      },
      boxShadow: {
        glow: "0 0 24px rgba(0, 255, 156, 0.18)",
        "glow-soft": "0 0 12px rgba(0, 255, 156, 0.10)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        "scan": "scan 6s linear infinite",
      },
      keyframes: {
        scan: {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(100%)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
