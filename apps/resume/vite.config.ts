import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import svgr from "vite-plugin-svgr";
import { qrcode } from "vite-plugin-qrcode";
import { execSync } from "node:child_process";
import { resolve } from "path";
import autoprefixer from "autoprefixer";
import pkg from "./package.json" with { type: "json" };

function readCommit() {
  try {
    return execSync("git rev-parse --short HEAD", { encoding: "utf8" }).trim();
  } catch {
    // A source archive has no .git, and the build should still succeed.
    return "dev";
  }
}

export default defineConfig({
  plugins: [
    react(),
    svgr(),
    qrcode(),
    {
      name: "dev-content-security-policy",
      apply: "serve",
      transformIndexHtml(html) {
        // Vite uses an inline React refresh preamble and a WebSocket in development.
        return html
          .replace("script-src 'self';", "script-src 'self' 'unsafe-inline';")
          .replace("connect-src 'self';", "connect-src 'self' ws: wss:;");
      },
    },
  ],
  base: "./",
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
    __APP_COMMIT__: JSON.stringify(readCommit()),
  },
  server: {
    watch: { usePolling: true },
    fs: { allow: [import.meta.dirname, resolve(import.meta.dirname, "../../node_modules")] },
  },
  css: { postcss: { plugins: [autoprefixer({})] } },
  resolve: {
    alias: [{ find: "@", replacement: resolve(import.meta.dirname, "./src") }],
  },
  build: {
    // The CSP allows fonts from 'self' only, so font files must never become data: URLs.
    assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined),
    rollupOptions: {
      output: {
        manualChunks(id: string) {
          if (id.includes("node_modules/react-dom") || id.includes("node_modules/react/")) {
            return "vendor-react";
          }
          if (id.includes("node_modules/i18next") || id.includes("node_modules/react-i18next")) {
            return "vendor-i18n";
          }
        },
      },
    },
  },
});
