import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{ts,tsx}",
    "./src/components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        sage: {
          50: "#f1f5ef",
          100: "#e3ebe0",
          200: "#c8d6c2",
          300: "#a3baa0",
          400: "#739571",
          500: "#4f7356", // Retro Sunshine sage
          600: "#44644a",
          700: "#3a563f",
          800: "#2f4634",
          900: "#263a2b",
        },
        cream: {
          50: "#fffaf2",
          100: "#fbf3e8",
          200: "#f3e6d3",
        },
        ink: "#23395b",
        gold: "#e9a23b",
        navy: "#23395b",
        clay: { DEFAULT: "#b5543a", dark: "#9e452f" },
        peach: "#f7d3b5",
        sun: "#e9a23b",
      },
      fontFamily: {
        display: ["var(--font-display)", "serif"],
        sans: ["var(--font-sans)", "sans-serif"],
      },
      maxWidth: {
        content: "1180px",
      },
    },
  },
  plugins: [],
};

export default config;
