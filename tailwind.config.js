/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        bg:       '#0d0d0f',
        surface:  '#141418',
        surface2: '#1c1c22',
        surface3: '#242430',
        border:   '#ffffff12',
        teal:     '#1d9e75',
        amber:    '#efa027',
        coral:    '#d85a30',
        ink:      '#f0eee8',
        muted:    '#888892',
      },
      fontFamily: {
        sans: ['Inter', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
