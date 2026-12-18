/// <reference types="vitest" />
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

// Content Security Policy for the production build. The site is fully static and only loads
// its own scripts, styles and media (the optional Live2D sheet previews live on pack.skowt.cc).
// Inline scripts are blocked, which makes XSS attempts much harder. Dev mode is left out of the
// meta tag because Vite injects an inline refresh preamble while serving locally.
const CONTENT_SECURITY_POLICY = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://pack.skowt.cc",
  "font-src 'self' data:",
  "media-src 'self'",
  "connect-src 'self'",
  "object-src 'none'",
  "frame-src 'none'",
  "base-uri 'self'",
  "form-action 'none'",
].join("; ");

function contentSecurityPolicyPlugin(): Plugin {
  return {
    name: "sekai-content-security-policy",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html) {
        return {
          html,
          tags: [
            {
              tag: "meta",
              attrs: { "http-equiv": "Content-Security-Policy", content: CONTENT_SECURITY_POLICY },
              injectTo: "head-prepend",
            },
          ],
        };
      },
    },
  };
}

// A relative base lets the site work on GitHub Pages under any repository name.
export default defineConfig({
  base: "./",
  plugins: [react(), contentSecurityPolicyPlugin()],
  test: { environment: "node", include: ["src/**/*.test.{ts,tsx}"] },
});
