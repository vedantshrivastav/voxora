const colors = require("./src/constant/colors");
/** @type {import('tailwindcss').Config} */
module.exports = {
  // NOTE: Update this to include the paths to all files that contain Nativewind classes.
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  darkMode: "class",
  theme: {
    extend: {
      colors,
      borderRadius: {
        tile: "22px",
        card: "18px",
        button: "14px",
        chip: "10px",
        tag: "6px",
      },
    },
  },
  plugins: [],
};
