/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./app/**/*.{js,ts,jsx,tsx,mdx}','./components/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter','DM Sans','system-ui','sans-serif'],
        mono: ['JetBrains Mono','Fira Code','monospace'],
      },
      colors: {
        bg:     '#07080F',
        surface:'#0E1018',
        card:   '#13151F',
        border: '#1E2130',
        border2:'#252838',
        vio:    '#7C5CFC',
        vio2:   '#9B7EFF',
        vio3:   '#C4B0FF',
        txt1:   '#F0EFFF',
        txt2:   '#9892B8',
        txt3:   '#5C5880',
        good:   '#34D399',
        warn:   '#FBBF24',
        bad:    '#F87171',
      },
    },
  },
  plugins: [],
}
