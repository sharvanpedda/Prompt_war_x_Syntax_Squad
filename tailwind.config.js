const { join } = require('path');

module.exports = {
  content: [
    './client/**/*.{js,jsx,ts,tsx}',
    './server/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Space Grotesk', 'Geist', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'system-ui', 'sans-serif'],
      },
      animation: {
        'nanotech-assemble': 'nanotechAssemble 0.5s ease-out forwards',
        'nanotech-disassemble': 'nanotechDisassemble 0.5s ease-out forwards',
      },
      keyframes: {
        nanotechAssemble: {
          '0%': { opacity: 0, transform: 'scale(0.95) rotate(Xdeg Ydeg Zdeg)' },
          '100%': { opacity: 1, transform: 'scale(1) rotate(0deg 0deg 0deg)' },
        },
        nanotechDisassemble: {
          '0%': { opacity: 1, transform: 'scale(1) rotate(0deg 0deg 0deg)' },
          '100%': { opacity: 0, transform: 'scale(0.95) rotate(Xdeg Ydeg Zdeg)' },
        },
      },
    },
  },
  plugins: [],
};