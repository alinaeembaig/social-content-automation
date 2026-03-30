import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      colors: {
        ink: "#101828",
        tide: "#0f766e",
        clay: "#b45309",
        mist: "#f0f9ff",
        shell: "#fffaf0"
      },
      boxShadow: {
        soft: "0 24px 48px rgba(15, 23, 42, 0.12)"
      },
      borderRadius: {
        xl2: "1.5rem"
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Segoe UI", "sans-serif"]
      }
    }
  },
  plugins: []
};

export default config;

