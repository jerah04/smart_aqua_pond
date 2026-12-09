import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        ocean: {
          950: "#123b67",
          900: "#1d4f7d",
          800: "#2e75ad",
          700: "#3b82b8",
          600: "#579ad0",
          500: "#75afe0",
          100: "#e7f3ff"
        }
      },
      boxShadow: { soft: "0 12px 35px rgba(53, 117, 169, 0.08)" }
    }
  },
  plugins: []
};
export default config;
