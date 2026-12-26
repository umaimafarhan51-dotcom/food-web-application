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
        lime: {
          zest: "#A3FF12",
          hover: "#90E600",
          soft: "#ECFFCC",
        },
        charcoal: {
          DEFAULT: "#1A1A1A",
          soft: "#262626",
          deep: "#111111",
        },
        surface: {
          white: "#FFFFFF",
          gray: "#F5F5F5",
        },
        coral: {
          DEFAULT: "#FF6B35",
          soft: "#FFF0EA",
        },
        muted: {
          DEFAULT: "#6B7280",
          light: "#9CA3AF",
        },
        border: {
          DEFAULT: "#E5E7EB",
        },
      },
      fontFamily: {
        poppins: ["var(--font-poppins)", "Poppins", "system-ui", "sans-serif"],
        inter: ["var(--font-inter)", "Inter", "system-ui", "sans-serif"],
      },
      boxShadow: {
        card: "0 2px 14px rgba(0, 0, 0, 0.05)",
        "card-hover": "0 12px 30px rgba(0, 0, 0, 0.09)",
        glow: "0 6px 24px rgba(163, 255, 18, 0.35)",
      },
      borderRadius: {
        "2xl": "1rem",
        "3xl": "1.5rem",
      },
    },
  },
  plugins: [],
};

export default config;
