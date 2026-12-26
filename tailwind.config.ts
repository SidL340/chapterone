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
          950: "#051427",
          900: "#081C36",
          800: "#122B4B",
          700: "#1E3A5F",
          600: "#2C4D78",
        },
        brass: {
          50: "#FEF9EC",
          100: "#FCEFD2",
          200: "#F6DFAA",
          300: "#F0CD7A",
          400: "#DDA83B",
          500: "#C9922B",
          600: "#A8761D",
          700: "#855A12",
        },
        sanctuary: {
          forest: "#133A2A",
          forestLight: "#1B4D38",
          sage: "#A7D0BA",
          olive: "#7B8765",
          birch: "#E5D2B5",
          ivory: "#FAF7F0",
        },
        parchment: {
          50: "#FCFCF9",
          100: "#F7F6F1",
          200: "#EFECE1",
          300: "#DFD9C7",
        },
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
