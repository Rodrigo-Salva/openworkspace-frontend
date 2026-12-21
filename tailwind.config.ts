import type { Config } from 'tailwindcss';

const colors = require('./src/styles/tokens/colors.cjs');
const boxShadow = require('./src/styles/tokens/box-shadow.cjs');
const tailwindColors = require('tailwindcss/colors');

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
        // Tailwind's default "gray" leans slate/blue-tinted; swap it for the true-neutral
        // scale so every dark:bg-gray-*/text-gray-* in the app reads as Notion-style
        // neutral gray instead of navy, without having to touch each component.
        gray: tailwindColors.neutral,
        brand: {
          50: '#f1f4fc',
          100: '#e0e7f8',
          200: '#bdccef',
          300: '#8ea8e4',
          400: '#5179d6',
          500: '#144ac7', // WorkSabero brand blue
          600: '#113fa9',
          700: '#0e3287',
          800: '#0a2667',
          900: '#071b4a',
        },
        navy: '#0a1b3f', // WorkSabero dark wordmark/ink color
        red: {
          50: '#fcf0f1',
          100: '#f9dfe1',
          200: '#f3babe',
          300: '#ea8990',
          400: '#df4953',
          500: '#d40917', // WorkSabero brand red
          600: '#b40814',
          700: '#900610',
          800: '#6e050c',
          900: '#4e0309',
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
