/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ['class'],
  content: ['./index.html', './src/**/*.{vue,js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        yes: 'var(--bryanlabs-blue)',
        no: '#f87171',
        info: 'var(--bryanlabs-blue)',
        main: 'var(--bryanlabs-main-text)',
        secondary: 'var(--text-secondary)',
        active: 'var(--bg-active)',
        'bryanlabs-green': 'var(--bryanlabs-blue)',
        'bryanlabs-dark': 'var(--bryanlabs-dark)',
        'bryanlabs-blue': 'var(--bryanlabs-blue)',
        'bryanlabs-purple': 'var(--bryanlabs-purple)',
        'bryanlabs-black': 'var(--bryanlabs-black)',
        'bryanlabs-white': 'var(--bryanlabs-white)',
        'bryanlabs-gray': 'var(--bryanlabs-gray)',
      },
      backgroundImage: {
        'bryanlabs-gradient': 'linear-gradient(135deg, #60a5fa 0%, #8b5cf6 100%)',
      },
    },
  },
  plugins: [require('daisyui')],
  daisyui: {
    themes: [
      {
        light: {
          ...require('daisyui/src/theming/themes')['[data-theme=light]'],
          primary: '#2563eb',
          secondary: '#8b5cf6',
          accent: '#8b5cf6',
        },
      },
      {
        dark: {
          ...require('daisyui/src/theming/themes')['[data-theme=dark]'],
          primary: '#60a5fa',
          'primary-content': '#ffffff',
          secondary: '#8b5cf6',
          accent: '#8b5cf6',
          'base-100': '#242538',
          'base-200': '#2a2b3d',
          'base-300': '#3a3b4d',
          'base-content': '#e0e7ff',
          neutral: '#2a2b3d',
          info: '#60a5fa',
          success: '#10b981',
          warning: '#f59e0b',
          error: '#f87171',
        },
      },
    ],
  },
};
