/**
 * config.ts — Change ONLY this file when your backend URL changes
 * All screens import BACKEND_URL from here automatically
 */

// ── Cloudflare Tunnel URL (update when you restart cloudflared) ───────────────
// Run: cloudflared-windows-amd64.exe tunnel --url http://localhost:8000
// Copy the URL shown and paste below:
const BACKEND_URL = 'https://syndication-around-points-universal.trycloudflare.com';

// ── Local WiFi (use this if AP Isolation is OFF on your router) ───────────────
// const BACKEND_URL = 'http://192.168.100.12:8000';

export default BACKEND_URL;
