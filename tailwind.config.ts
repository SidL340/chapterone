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
        // Real Chapter One Satdobato Classroom & Hall Paint Palette
        classroom: {
          cream: "#F6F3EB",       // Glossy warm cream tile & bright wall canvas
          white: "#FFFFFF",       // Crisp painted white architectural wall stripes
          mint: "#E5F2EA",        // Pastel mint-green accent wall (study/AC wall)
          mintDeep: "#CBE3D4",    // Deeper mint tint for hover & table headers
          mintBorder: "#B9D6C4",  // Crisp architectural 1px divider
          forest: "#153D2C",      // Signature deep forest-green painted wall stripes
          forestDark: "#0E2B1F",  // Ultra high-contrast pine ink for headings & footer
          forestHover: "#1D513B", // Hover state for forest buttons
          bodyInk: "#253E32",     // Crisp readable pine-slate body copy
          sageInk: "#436052",     // Accessible muted label ink (>= 5.5:1 on light)
          birch: "#F2E9D8",       // Light natural birch wood study cubicle warmth
          birchBorder: "#DFCEB0", // Birch frame border
        },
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
          600: "#9E6E1A",
          700: "#7A520E",
        },
        sanctuary: {
          forest: "#153D2C",
          forestLight: "#1D513B",
          sage: "#CBE3D4",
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
