import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#172033",
        muted: "#64748b",
        surface: "#f7f8fb",
        brand: "#0f766e",
        accent: "#f59e0b",
      },
      boxShadow: {
        soft: "0 24px 70px rgba(15, 23, 42, 0.10)",
      },
    },
  },
  plugins: [],
};

export default config;
