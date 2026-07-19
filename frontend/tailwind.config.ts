import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#0A0A0A",
          soft: "#121212",
          panel: "#1A1A1A",
          raised: "#242424",
          deep: "#06110A",
          text: "#E8E8E0",
          bright: "#F5F5F0",
        },
        line: "#2E2E2E",
        accent: {
          DEFAULT: "#3ECF8E",
          soft: "#7AEBB0",
          dim: "#1F7A4F",
        },
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: [
          "var(--font-display)",
          "var(--font-mono)",
          "ui-monospace",
          "monospace",
        ],
        mono: ["var(--font-mono)", "ui-monospace", "monospace"],
      },
      borderRadius: {
        DEFAULT: "0.25rem",
      },
      boxShadow: {
        panel: "0 16px 40px rgba(0,0,0,0.4)",
        insetTop: "inset 0 1px 0 rgba(255,255,255,0.04)",
      },
      transitionTimingFunction: {
        "out-expo": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
    },
  },
  plugins: [],
};

export default config;
