import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
export default defineConfig({
  plugins: [react()],
  base: "./",
  server: {
    host: "0.0.0.0",
    fs: {
      deny: [
        ".env",
        ".env.*",
        "*.{crt,pem,key,p12,pfx,cer,der}",
        ".npmrc",
        ".yarnrc.yml",
        "**/.git/**",
        "**/.data/**",
        "**/server/**",
        "**/src/games/party-engine.js",
        "**/src/games/trivial-questions.js",
        "**/src/games/trivial-nuevas.js",
        "**/src/games/cartas-mazo.js",
        "**/src/games/impostor-engine.js",
        "**/src/games/{tabu,verdad}/tarjetas.js",
        "**/src/games/escape/guion.js",
        "**/src/games/{tabu,patata,verdad,cluedo,intelect,trenes,escape}/engine.js",
        "**/node_modules-interrupted/**",
        "**/.node_modules-interrupted/**",
      ],
    },
    watch: {
      ignored: [
        "**/.data/**",
        "**/node_modules-interrupted/**",
        "**/.node_modules-interrupted/**",
      ],
    },
  },
  build: {
    outDir: "dist",
    target: ["es2020", "safari14", "chrome84", "firefox80"],
  },
});
