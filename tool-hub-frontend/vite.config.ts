import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { componentTagger } from "lovable-tagger";
import fs from "fs";

function generateSitemapPlugin() {
  return {
    name: "sitemap-generator",
    buildStart() {
      try {
        const toolsDataSrc = fs.readFileSync(path.resolve(__dirname, "./src/data/toolsData.ts"), "utf-8");
        const hrefs = [...toolsDataSrc.matchAll(/href:\s*["']([^"']+)["']/g)]
          .map(m => m[1])
          .filter(href => href.startsWith("/"));

        const staticRoutes = ["/", "/tools", "/categories"];
        const allRoutes = [...new Set([...staticRoutes, ...hrefs])];

        const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${allRoutes
  .map(
    route => `  <url>
    <loc>https://thedapachecker.com${route}</loc>
    <changefreq>weekly</changefreq>
    <priority>${route === "/" ? "1.0" : "0.8"}</priority>
  </url>`
  )
  .join("\n")}
</urlset>`;
        
        fs.writeFileSync(path.resolve(__dirname, "./public/sitemap.xml"), sitemapXml);
        console.log(`✅ Generated sitemap.xml with ${allRoutes.length} urls`);
      } catch (err) {
        console.error("Failed to generate sitemap:", err);
      }
    }
  };
}

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => ({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [
    react(),
    generateSitemapPlugin(),
    mode === "development" && componentTagger()
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
}));
