import { cpSync, mkdirSync } from "node:fs";
mkdirSync("public/pdfjs", { recursive: true });
for (const sub of ["LICENSE", "cmaps", "standard_fonts", "wasm", "iccs"])
  cpSync("node_modules/pdfjs-dist/" + sub, "public/pdfjs/" + sub, {
    recursive: true,
  });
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
