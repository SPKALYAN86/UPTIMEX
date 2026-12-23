import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        display: ["var(--font-display)", "ui-serif", "Georgia", "serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Warm paper + ink tokens for the public pages
        paper: {
          DEFAULT: "#f5f0e6",
          light: "#faf7f1",
          dark: "#ebe3d5",
        },
        ink: {
          DEFAULT: "#1c1917",
          soft: "#3a342e",
          muted: "#6f665b",
        },
        clay: {
          50: "#fcf4ef",
          100: "#f9e5da",
          200: "#f2c8b5",
          300: "#e9a489",
          400: "#e08060",
          500: "#cf6242",
          600: "#b54c30",
          700: "#943c28",
          800: "#783325",
          900: "#632c22",
        },
        // Override zinc with a warm charcoal scale so the dark dashboard
        // stops looking like every other blue-black Tailwind template.
        zinc: {
          50: "#faf8f4",
          100: "#f2eee7",
          200: "#e4ddd2",
          300: "#cfc5b5",
          400: "#a99d8d",
          500: "#877b6c",
          600: "#675d51",
          700: "#4e463d",
          800: "#322c26",
          900: "#211d19",
          950: "#161311",
        },
        // Muted moss green instead of neon emerald
        emerald: {
          50: "#f1f6f1",
          100: "#e0ecdf",
          200: "#c2d9c3",
          300: "#99bf9c",
          400: "#72a177",
          500: "#54845b",
          600: "#406948",
          700: "#35543b",
          800: "#2c4431",
          900: "#25382a",
          950: "#132015",
        },
        status: {
          operational: "#72a177",
          down: "#d9644f",
          degraded: "#d8a13a",
          maintenance: "#6a8caf",
          paused: "#877b6c",
        },
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        pulse_subtle: {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.5" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "pulse-subtle": "pulse_subtle 2s cubic-bezier(0.4, 0, 0.6, 1) infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};

export default config;
