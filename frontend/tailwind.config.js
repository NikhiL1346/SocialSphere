import daisyui from "daisyui";

/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Outfit', 'Inter', 'system-ui', 'sans-serif'],
      },
      animation: {
        'fade-in': 'fadeIn 0.5s ease-out forwards',
        'slide-up': 'slideUp 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards',
        'glass-glow': 'glassGlow 4s linear infinite',
      },
      keyframes: {
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { transform: 'translateY(20px)', opacity: '0' },
          '100%': { transform: 'translateY(0)', opacity: '1' },
        },
        glassGlow: {
          '0%, 100%': { 'border-color': 'rgba(255, 255, 255, 0.05)' },
          '50%': { 'border-color': 'rgba(59, 130, 246, 0.3)' },
        }
      },
    },
  },
  plugins: [daisyui],
  daisyui: {
    themes: [
      "light",
      "black",
      "dark",
    ],
  },
};
