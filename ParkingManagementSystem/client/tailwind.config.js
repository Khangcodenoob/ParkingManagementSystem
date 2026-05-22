/** @type {import('tailwindcss').Config} */
export default {
  /* Prefer selector + data-theme (Tailwind 3.4+). More reliable than legacy class &:is(.dark *). */
  darkMode: ["selector", '[data-theme="dark"]'],
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      // ── Color System ──────────────────────────────────────────
      colors: {
        brand: {
          50:  "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#93c5fd",
          400: "#60a5fa",
          500: "#3b82f6",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a",
        },
      },

      // ── Sidebar width token ───────────────────────────────────
      width: {
        sidebar: "260px",
      },

      // ── Typography ────────────────────────────────────────────
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"],
      },

      // ── Animations ────────────────────────────────────────────
      keyframes: {
        "slide-in-right": {
          "0%":   { transform: "translateX(110%)", opacity: "0" },
          "100%": { transform: "translateX(0)",    opacity: "1" },
        },
        "slide-out-right": {
          "0%":   { transform: "translateX(0)",    opacity: "1" },
          "100%": { transform: "translateX(110%)", opacity: "0" },
        },
        "fade-in": {
          "0%":   { opacity: "0", transform: "scale(0.97)" },
          "100%": { opacity: "1", transform: "scale(1)" },
        },
        "fade-in-up": {
          "0%":   { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "slide-in-right":  "slide-in-right 0.25s ease-out",
        "slide-out-right": "slide-out-right 0.2s ease-in",
        "fade-in":         "fade-in 0.2s ease-out",
        "fade-in-up":      "fade-in-up 0.25s ease-out",
      },

      // ── Box shadows ───────────────────────────────────────────
      boxShadow: {
        card: "0 1px 3px 0 rgb(0 0 0 / 0.08), 0 1px 2px -1px rgb(0 0 0 / 0.06)",
        "card-hover": "0 4px 12px 0 rgb(0 0 0 / 0.1)",
        "nav":  "0 1px 3px 0 rgb(0 0 0 / 0.07)",
      },
    },
  },
  plugins: [],
};
