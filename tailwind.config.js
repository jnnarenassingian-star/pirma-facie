import animate from "tailwindcss-animate";
/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        navy: { DEFAULT: "#1c2b4a", 950: "#0b1222", 900: "#111a2e", 800: "#172440", 700: "#24375e" },
        coral: { DEFAULT: "#ff6b57", soft: "#ff8a7a" },
        cream: { DEFAULT: "#f5f1ea", muted: "#b9c0cf", dim: "#8a93a8" },
        sage: { DEFAULT: "#6f8a6a", light: "#9fb89a" },
        gold: { DEFAULT: "#d9b062", deep: "#c99a45" },
        ink: "#111111",
        border: "rgba(255,255,255,0.12)",
      },
      fontFamily: {
        display: ['"Cabinet Grotesk"', '"Bricolage Grotesque"', "system-ui", "sans-serif"],
        sans: ["Inter", "system-ui", "-apple-system", '"Segoe UI"', "sans-serif"],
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
