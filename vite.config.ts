import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Absolute '/' asset paths so nested SPA copies like /education/index.html load JS/CSS.
// GitHub Pages can still override with VITE_BASE_PATH=/ACAC/.
const base = process.env.VITE_BASE_PATH ?? "/";

export default defineConfig({
  plugins: [react()],
  base,
});
