import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// The tutor room is a React app; the public tools site stays plain files built by build.py.
export default defineConfig({
  root: "tutor-app",
  envDir: "..",
  plugins: [react()],
  build: { outDir: "../dist-tutor", emptyOutDir: true },
});
