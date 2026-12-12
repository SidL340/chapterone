import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        oxford: {
          950: "#060D17",
          900: "#0B192C",
          800: "#1E2E46",
          700: "#2B3F5E",
          600: "#3E5880",
        },
        brass: {
          50: "#FAF7F2",
          100: "#F3EDE2",
          200: "#E6D8BF",
          300: "#DEC091",
          400: "#C89F65",
          500: "#B8863B",
          600: "#9E6E27",
          700: "#7E561C",
        },
        parchment: {
          50: "#FCFCF9",
          100: "#F7F6F1",
          200: "#EFECE1",
          300: "#DFD9C7",
        }
      },
      fontFamily: {
        serif: ["Newsreader", "Merriweather", "Georgia", "serif"],
        sans: ["Plus Jakarta Sans", "Inter", "system-ui", "sans-serif"],
        mono: ["Geist Mono", "JetBrains Mono", "monospace"],
      },
    },
  },
  plugins: [],
};
export default config;
