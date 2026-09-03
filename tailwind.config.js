/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        "usiu-navy": "#002147",
        "usiu-red": "#CC0000",
      },
    },
  },
  plugins: [],
};
