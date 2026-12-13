import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The tutor room is a React app. On Netlify it is served under /tutor/; locally it stays at the root.
export default defineConfig(({ command }) => ({
  root: "tutor-app",
  base: command === "build" ? "/tutor/" : "/",
  envDir: "..",
  plugins: [react()],
  build: { outDir: "../dist-tutor", emptyOutDir: true },
}));
