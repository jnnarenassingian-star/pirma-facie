import animate from "tailwindcss-animate";
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#1c2b4a", 950: "#0b1222", 900: "#111a2e", 800: "#172440", 700: "#24375e" },
        coral: { DEFAULT: "#ff6b57", soft: "#ff8a7a" },
        cream: { DEFAULT: "#1c2b4a", muted: "#4b5670", dim: "#5f6880" },
        paper: "#faf6ed",
        burgundy: "#6b1f2e",
        sage: { DEFAULT: "#6f8a6a", light: "#9fb89a" },
        gold: { DEFAULT: "#a87b2f", deep: "#8c6522" },
        ink: "#111111",
        border: "rgba(28,43,74,0.12)",
      },
      fontFamily: {
        display: ['"Cabinet Grotesk"', '"Bricolage Grotesque"', "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "-apple-system", '"Segoe UI"', "sans-serif"],
        serif: ['"Times New Roman"', "Times", "Georgia", "serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "Menlo", "monospace"],
      },
      borderRadius: { glass: "26px", xl2: "18px" },
      keyframes: {
        "fade-up": { from: { opacity: "0", transform: "translateY(8px)" }, to: { opacity: "1", transform: "none" } },
      },
      animation: { "fade-up": "fade-up .25s ease-out both" },
    },
  },
  plugins: [animate],
};
