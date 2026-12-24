import { defineConfig } from "vite";

// Relative base so the built site works from any host or sub-path (GitHub Pages, Netlify, Cloudflare Pages).
export default defineConfig({
  base: "./",
  build: {
    target: "es2022",
    rollupOptions: {
      input: ["index.html", "spatial-intelligence/index.html", "ai-in-aec/index.html", "revit-and-rhino/index.html"],
    },
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 700,
  },
});
