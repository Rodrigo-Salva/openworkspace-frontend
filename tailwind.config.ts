import type { Config } from 'tailwindcss';

const colors = require('./src/styles/tokens/colors.cjs');
const boxShadow = require('./src/styles/tokens/box-shadow.cjs');

const config: Config = {
  darkMode: ['class', '[data-dark-mode="true"]'],
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
    './src/presentation/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        ...colors,
        brand: {
          50: '#f2fcff',
          100: '#e0f8ff',
          200: '#c2f2ff',
          300: '#8ee5fd',
          400: '#52d1f4',
          500: '#00bcf0', // Official AppFlowy Cyan Primary
          600: '#009fd1',
          700: '#0079a5',
          800: '#00597a',
          900: '#003d4d',
        },
      },
      boxShadow,
      borderRadius: {
        100: '4px',
        200: '6px',
        300: '8px',
        400: '12px',
        500: '16px',
        600: '20px',
      },
      padding: {
        100: '4px',
        200: '6px',
        300: '8px',
        400: '12px',
        500: '16px',
        600: '20px',
        xs: '4px',
        sm: '6px',
        md: '12px',
        lg: '16px',
        xl: '20px',
      },
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
    },
  },
  plugins: [],
};

export default config;
