import { ai } from "./ai.js";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  plugins: [
    { name: "layout", configureServer: ai, configurePreviewServer: ai },
    react(),
    tailwind(),
  ],
  build: { target: "es2022" },
});
