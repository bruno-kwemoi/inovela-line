import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      // Brand palette from the InoVela proposal deck (names kept so existing classes still work)
      colors: { burgundy: "#40162A", cream: "#F4EFF7", blush: "#CEC0D9", ink: "#2A0F1C" },
    },
  },
  plugins: [],
};
export default config;
