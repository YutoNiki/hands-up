/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: {
          DEFAULT: "#1a1523",
          soft: "#4a4458",
          faint: "#8b8598",
        },
        canvas: {
          DEFAULT: "#f7f5f2",
          raised: "#fffefc",
        },
        accent: {
          DEFAULT: "#3d5a80",
          hover: "#2f4a6d",
          soft: "#e8eef5",
        },
        coral: {
          DEFAULT: "#ee6c4d",
          soft: "#fbe4dd",
        },
        line: "#e7e3dd",
      },
      fontFamily: {
        sans: [
          '"Inter"',
          "system-ui",
          "-apple-system",
          '"Segoe UI"',
          "Roboto",
          '"Hiragino Sans"',
          '"Noto Sans JP"',
          "sans-serif",
        ],
        display: [
          '"Zilla Slab"',
          '"Hiragino Mincho ProN"',
          "Georgia",
          "serif",
        ],
      },
      boxShadow: {
        soft: "0 1px 2px rgba(26,21,35,0.04), 0 4px 16px rgba(26,21,35,0.06)",
        lift: "0 8px 30px rgba(26,21,35,0.10)",
        glass: "0 8px 32px rgba(61,90,128,0.12)",
      },
      borderRadius: {
        xl2: "1.25rem",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0", transform: "translateY(8px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
      },
      animation: {
        "fade-in": "fade-in 0.4s ease-out",
      },
    },
  },
  plugins: [],
};
