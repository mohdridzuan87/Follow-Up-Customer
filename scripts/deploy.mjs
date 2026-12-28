// Deploy ke Cloudflare (Workers static assets, Wan 28 Dis 2026): node scripts/deploy.mjs
// Salin hanya fail app ke folder .dist (bukan worker/, scripts/, graphify-out/, .git) kemudian wrangler pages deploy.
import fs from "node:fs"; import path from "node:path"; import { execSync } from "node:child_process"; import { fileURLToPath } from "node:url";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dist = path.join(root, ".dist");
const FILES = ["index.html", "app.js", "cars.js", "config.js", "drive.js", "style.css", "sw.js", "manifest.json", "privacy.html", "inter-pdf.js", "jspdf.umd.min.js", "icon.svg", "favicon-64.png", "app-logo.png", "app-icon-180.png", "app-icon-192.png", "app-icon-512.png"];
const DIRS = ["ehak", "vendor"];
fs.rmSync(dist, { recursive: true, force: true }); fs.mkdirSync(dist);
for (const f of FILES) fs.copyFileSync(path.join(root, f), path.join(dist, f));
for (const d of DIRS) fs.cpSync(path.join(root, d), path.join(dist, d), { recursive: true });
fs.writeFileSync(path.join(dist, "_headers"), "/*\n  Cache-Control: no-cache\n/vendor/*\n  Cache-Control: public, max-age=31536000, immutable\n");

// .dist dipadam selepas deploy: ia salinan fail app sahaja, dan jangan masuk sandaran Drive/GitHub (imbasan rahsia salah kesan fon base64 di dalamnya).
try { execSync("npx wrangler deploy", { stdio: "inherit", cwd: root, env: { ...process.env, WRANGLER_HIDE_BANNER: "true" } }); }
finally { fs.rmSync(dist, { recursive: true, force: true }); }
