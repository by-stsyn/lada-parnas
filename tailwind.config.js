/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"LADA Pragmatica"', 'Roboto', 'Arial', 'system-ui', 'sans-serif'],
      },
      colors: {
        lada: {
          DEFAULT: '#e37639',
          hover: '#cf662b',
          tint: '#fdf6f2',
        },
        steel: '#4c5865',
        body: '#54616c',
        muted: '#66727d',
        'muted-alt': '#637283',
        subtle: '#848e98',
        footnote: '#a6adb5',
        surface: {
          DEFAULT: '#f7f8f8',
          alt: '#f4f4f4',
          contrast: '#eeeeee',
        },
        line: '#eaefef',
        'line-strong': '#d9dcdc',
        graphite: '#4c5865',
        onyx: '#4c5865',
      },
    },
  },
  plugins: [],
};
