import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        cream: "#FBF9F4",
        porcelain: "#F4F0E6",
        gold: {
          50: "#FBF6E9",
          100: "#F3E7C1",
          200: "#E8D48F",
          300: "#D9B961",
          400: "#C6A24A",
          500: "#B08D3E",
          600: "#8F7130",
          700: "#6E5624",
        },
        ink: "#2A2622",
        clay: "#8C7A66",
      },
      fontFamily: {
        display: ["var(--font-fraunces)", "serif"],
        body: ["var(--font-inter)", "sans-serif"],
      },
      boxShadow: {
        soft: "0 8px 30px -12px rgba(176, 141, 62, 0.25)",
      },
      backgroundImage: {
        "gold-line":
          "linear-gradient(90deg, transparent, #D9B961, transparent)",
      },
    },
  },
  plugins: [],
};
export default config;
