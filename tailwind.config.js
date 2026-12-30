/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['LADA Pragmatica', 'Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        graphite: '#4D5964',
        onyx: '#1B1B1B',
        lada: '#FF7900',
      },
    },
  },
  plugins: [],
};
