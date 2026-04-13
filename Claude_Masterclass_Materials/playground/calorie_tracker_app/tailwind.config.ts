import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-dm-sans)", "DM Sans", "sans-serif"],
        display: ["var(--font-outfit)", "Outfit", "sans-serif"],
      },
      colors: {
        surface: "#FFFFFF",
        "surface-warm": "#FAF9F6",
        primary: {
          DEFAULT: "#2D6A4F",
          light: "#74C69D",
          muted: "#D8F3DC",
          dark: "#1B4332",
        },
        accent: {
          DEFAULT: "#C5804E",
          muted: "#F5E6D4",
        },
        ink: "#1C1C1E",
        "ink-muted": "#6E6E73",
        "ink-faint": "#AEAEB2",
        "app-border": "#E5E2D9",
        "app-bg": "#F4F1EB",
      },
      boxShadow: {
        card: "0 1px 3px rgba(28,28,30,0.07), 0 1px 2px rgba(28,28,30,0.04)",
        "card-md": "0 4px 16px rgba(28,28,30,0.08), 0 1px 4px rgba(28,28,30,0.04)",
        modal: "0 24px 60px rgba(28,28,30,0.18), 0 8px 20px rgba(28,28,30,0.08)",
      },
      animation: {
        "fade-in": "fadeIn 0.2s ease-out",
        "slide-up": "slideUp 0.28s cubic-bezier(0.34, 1.56, 0.64, 1)",
        "bounce-dot": "bounceDot 0.9s ease-in-out infinite",
        "ring-fill": "ringFill 0.8s cubic-bezier(0.4, 0, 0.2, 1) forwards",
      },
      keyframes: {
        fadeIn: {
          from: { opacity: "0" },
          to: { opacity: "1" },
        },
        slideUp: {
          from: { transform: "translateY(14px) scale(0.98)", opacity: "0" },
          to: { transform: "translateY(0) scale(1)", opacity: "1" },
        },
        bounceDot: {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-5px)" },
        },
      },
    },
  },
  plugins: [],
};

export default config;
