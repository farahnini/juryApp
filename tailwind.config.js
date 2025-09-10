/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        malaysia: {
          red: '#CC0000',
          blue: '#010066',
          yellow: '#FFD700',
          white: '#FFFFFF'
        }
      },
      backgroundImage: {
        'malaysia-flag': 'linear-gradient(180deg, #CC0000 0%, #CC0000 7.14%, #FFFFFF 7.14%, #FFFFFF 14.28%, #CC0000 14.28%, #CC0000 21.42%, #FFFFFF 21.42%, #FFFFFF 28.56%, #CC0000 28.56%, #CC0000 35.7%, #FFFFFF 35.7%, #FFFFFF 42.84%, #CC0000 42.84%, #CC0000 50%, #010066 50%, #010066 100%)',
        'patriotic-gradient': 'linear-gradient(135deg, #CC0000 0%, #010066 50%, #FFD700 100%)'
      },
      fontFamily: {
        'malay': ['Poppins', 'sans-serif']
      }
    },
  },
  plugins: [],
}
