import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          50: "#f7f7f5",
          100: "#efeee9",
          200: "#d8d5cb",
          300: "#beb8a9",
          400: "#9f9782",
          500: "#867d67",
          600: "#6d6655",
          700: "#555043",
          800: "#403d34",
          900: "#292720",
          950: "#161611"
        },
        moss: {
          50: "#eef7f1",
          100: "#d8eedf",
          200: "#b4ddc0",
          300: "#85c39a",
          400: "#59a877",
          500: "#3e8f5e",
          600: "#2f734b",
          700: "#275c3d",
          800: "#224a33",
          900: "#1d3d2c",
          950: "#0e2117"
        },
        clay: {
          50: "#fbf4ef",
          100: "#f5e4d7",
          200: "#ecc6a8",
          300: "#e19d72",
          400: "#d87a48",
          500: "#ce612f",
          600: "#b04d26",
          700: "#8e3c21",
          800: "#72321f",
          900: "#5d2a1d",
          950: "#32130d"
        }
      },
      fontFamily: {
        sans: ["var(--font-sans)"],
        display: ["var(--font-display)"]
      },
      boxShadow: {
        soft: "0 20px 60px rgba(15, 22, 15, 0.12)"
      },
      animation: {
        floatIn: "floatIn 500ms ease-out",
        pulseLine: "pulseLine 2.4s ease-in-out infinite"
      },
      keyframes: {
        floatIn: {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" }
        },
        pulseLine: {
          "0%, 100%": { opacity: "0.45" },
          "50%": { opacity: "1" }
        }
      }
    }
  },
  plugins: []
};

export default config;
