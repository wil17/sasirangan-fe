/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        brown: {
          50:  '#FAF7F4',
          100: '#F0E8DF',
          200: '#DECCBA',
          300: '#C9AD93',
          400: '#B08D6E',
          500: '#9C6644',
          600: '#7A4E33',
          700: '#5C4033',
          800: '#3F2A1E',
          900: '#2A1B12',
        },
        gold: {
          100: '#FBF0C4',
          200: '#F5DC80',
          300: '#ECC94B',
          400: '#D4A017',
          500: '#B8860B',
          600: '#9A6F08',
        },
        sand: {
          50:  '#FEFDFB',
          100: '#F5F0E6',
          200: '#EDE4D4',
          300: '#E0D4BE',
          400: '#CFC0A5',
        },
        terra: {
          400: '#C47A56',
          500: '#9C6644',
          600: '#7A4E33',
        },
      },
      fontFamily: {
        serif:   ['"Cormorant Garamond"', '"Playfair Display"', 'Georgia', 'serif'],
        sans:    ['"DM Sans"', '"Nunito Sans"', 'system-ui', 'sans-serif'],
        display: ['"Cormorant Garamond"', 'serif'],
      },
      backgroundImage: {
        'batik-pattern': "url(\"data:image/svg+xml,%3Csvg width='80' height='80' viewBox='0 0 80 80' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%235C4033' fill-opacity='0.06'%3E%3Cpath d='M40 40c0-11.046-8.954-20-20-20S0 28.954 0 40s8.954 20 20 20 20-8.954 20-20zm20-20c0 11.046 8.954 20 20 20s20-8.954 20-20-8.954-20-20-20-20 8.954-20 20zM40 60c0 11.046 8.954 20 20 20s20-8.954 20-20-8.954-20-20-20-20 8.954-20 20z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
        'hero-dark':    'linear-gradient(135deg, #2A1B12 0%, #3F2A1E 35%, #5C4033 65%, #3F2A1E 100%)',
        'gold-shimmer': 'linear-gradient(135deg, #D4A017 0%, #ECC94B 50%, #D4A017 100%)',
        'warm-fade':    'linear-gradient(180deg, #FAF7F4 0%, #F5F0E6 100%)',
      },
      boxShadow: {
        'warm-sm': '0 2px 8px rgba(92, 64, 51, 0.08)',
        'warm':    '0 4px 16px rgba(92, 64, 51, 0.12)',
        'warm-lg': '0 8px 32px rgba(92, 64, 51, 0.18)',
        'warm-xl': '0 16px 48px rgba(92, 64, 51, 0.22)',
        'gold':    '0 4px 20px rgba(212, 160, 23, 0.3)',
        'inset-warm': 'inset 0 2px 8px rgba(92, 64, 51, 0.1)',
      },
      borderRadius: {
        'xl':  '0.875rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      },
    },
  },
  plugins: [],
}