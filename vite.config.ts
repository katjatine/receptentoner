import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

// base "./": de site werkt op elk adres (GitHub Pages in een submap, een eigen domein of lokaal),
// omdat de workshop in het hekje van het adres staat (…/#/goodcook) en niet in het pad.
export default defineConfig({
  plugins: [react()],
  base: "./",
  resolve: {
    alias: { "@": path.resolve(import.meta.dirname, "src") },
  },
  build: { outDir: "dist", emptyOutDir: true },
});
