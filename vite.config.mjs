import { readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

function paginasHtml() {
  const entradas = {};
  for (const carpeta of [".", "pages"]) {
    if (!existsSync(carpeta)) continue;
    for (const archivo of readdirSync(carpeta)) {
      if (!archivo.endsWith(".html")) continue;
      const nombre = carpeta === "." ? archivo.replace(".html", "") : `${carpeta}/${archivo.replace(".html", "")}`;
      entradas[nombre] = resolve(carpeta, archivo);
    }
  }
  return entradas;
}

export default defineConfig({
  plugins: [tailwindcss()],
  server: {
    port: 5173,
    strictPort: true, 
    watch: { ignored: ["**/db.json"] } 
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: { input: paginasHtml() }
  }
});
