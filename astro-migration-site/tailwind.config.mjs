/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,md,mdx,svelte,ts,tsx,vue}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        ink: '#111111',
        desk: '#FFDE03',
        alert: '#FF3D00',
        tool: '#03DAC5',
        play: '#FF80AB',
        term: '#4ADE80',
        paper: '#FFFDF5',
        note: '#FFF59D',
        night: '#1A1A1A',
        'night-panel': '#242424',
      },
      fontFamily: {
        display: ['"Archivo Black"', 'system-ui', 'sans-serif'],
        mono: ['"IBM Plex Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
      },
      boxShadow: {
        brutal: '6px 6px 0 #111111',
        'brutal-sm': '3px 3px 0 #111111',
        'brutal-alert': '6px 6px 0 #FF3D00',
      },
    },
  },
  plugins: [require('@tailwindcss/typography')],
};
