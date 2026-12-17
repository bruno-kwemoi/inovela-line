import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: { burgundy: "#7A2038", cream: "#FBF3EA", blush: "#F6D9DF", ink: "#3A1220" },
    },
  },
  plugins: [],
};
export default config;
