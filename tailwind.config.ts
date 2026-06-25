import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: {
          DEFAULT: "#0A0814",
          deep: "#060410",
        },
        surface: "rgba(255,255,255,0.05)",
        border: {
          DEFAULT: "rgba(255,255,255,0.08)",
        },
        pink: {
          DEFAULT: "#FF4F9A",
          soft: "#FF8FC2",
        },
        purple: {
          DEFAULT: "#8B5CF6",
          deep: "#6D28D9",
        },
        blue: {
          DEFAULT: "#4F8DFF",
          soft: "#7FB0FF",
        },
        muted: "#9892AB",
      },
      fontFamily: {
        display: ["var(--font-display)"],
        body: ["var(--font-body)"],
        mono: ["var(--font-mono)"],
      },
      backgroundImage: {
        "couple-gradient": "linear-gradient(135deg, #FF4F9A 0%, #8B5CF6 50%, #4F8DFF 100%)",
        "couple-gradient-soft": "linear-gradient(135deg, rgba(255,79,154,0.18) 0%, rgba(139,92,246,0.18) 50%, rgba(79,141,255,0.18) 100%)",
        "radial-glow": "radial-gradient(circle at 50% 0%, rgba(139,92,246,0.25), transparent 60%)",
      },
      borderRadius: {
        xl2: "1.25rem",
        xl3: "1.75rem",
      },
      keyframes: {
        "pulse-sync": {
          "0%, 100%": { transform: "scaleY(0.4)", opacity: "0.6" },
          "50%": { transform: "scaleY(1)", opacity: "1" },
        },
        float: {
          "0%": { transform: "translateY(0) translateX(0)", opacity: "0" },
          "10%": { opacity: "0.6" },
          "90%": { opacity: "0.6" },
          "100%": { transform: "translateY(-120vh) translateX(20px)", opacity: "0" },
        },
        "reaction-float": {
          "0%": { transform: "translateY(0) scale(0.6)", opacity: "0" },
          "15%": { transform: "translateY(-20px) scale(1.1)", opacity: "1" },
          "100%": { transform: "translateY(-220px) scale(1)", opacity: "0" },
        },
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
      animation: {
        "pulse-sync": "pulse-sync 1.1s ease-in-out infinite",
        float: "float 14s linear infinite",
        "reaction-float": "reaction-float 2.2s ease-out forwards",
        "fade-in": "fade-in 0.4s ease-out forwards",
        shimmer: "shimmer 2.5s linear infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
