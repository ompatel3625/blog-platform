/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,jsx,ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Playfair Display"', 'Georgia', 'serif'],
        body: ['"Source Serif 4"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono"', 'monospace'],
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        ink: {
          50: '#f7f6f3',
          100: '#ede9e0',
          200: '#d9d0c0',
          300: '#c0b09a',
          400: '#a68e72',
          500: '#8b6f52',
          600: '#735840',
          700: '#5c4432',
          800: '#463326',
          900: '#2e201a',
          950: '#1a100e',
        },
        parchment: '#faf8f3',
        cream: '#f5f0e8',
        gold: '#c9a84c',
        rust: '#c0432f',
      },
      typography: (theme) => ({
        DEFAULT: {
          css: {
            color: theme('colors.ink.800'),
            fontFamily: theme('fontFamily.body').join(', '),
            'h1,h2,h3,h4': { fontFamily: theme('fontFamily.display').join(', ') },
            a: { color: theme('colors.gold') },
            code: { fontFamily: theme('fontFamily.mono').join(', ') },
          },
        },
      }),
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
