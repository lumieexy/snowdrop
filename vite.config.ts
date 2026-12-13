import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { fileURLToPath } from "node:url";

// The tutor room is a React app. On Netlify it is served under /tutor/; locally it stays at the root.
// home.tsx is a second entry for the room tabs on the toolkit page, built to fixed names index.html can load.
const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
export default defineConfig(({ command }) => ({
  root: "tutor-app",
  base: command === "build" ? "/tutor/" : "/",
  envDir: "..",
  plugins: [react()],
  build: {
    outDir: "../dist-tutor",
    emptyOutDir: true,
    rollupOptions: {
      input: { room: here("tutor-app/index.html"), home: here("tutor-app/home.tsx") },
      output: {
        entryFileNames: (c) => (c.name === "home" ? "assets/home.js" : "assets/[name]-[hash].js"),
        assetFileNames: (f) => ((f.names ?? []).includes("home.css") ? "assets/home.css" : "assets/[name]-[hash][extname]"),
      },
    },
  },
}));
