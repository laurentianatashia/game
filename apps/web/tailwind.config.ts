import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          DEFAULT: "#3FA9F5",
          dark: "#2E89D6",
        },
        danger: "#E63A8E",
      },
    },
  },
  plugins: [],
};

export default config;
