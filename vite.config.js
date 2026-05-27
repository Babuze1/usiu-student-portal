// vite.config.js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["usiu-logo.svg", "robots.txt", "apple-touch-icon.png"],

      // What the browser shows when it prompts to install
      manifest: {
        name: "USIU Student Portal",
        short_name: "USIU Portal",
        description:
          "United States International University Africa — Student Portal",
        theme_color: "#002147",
        background_color: "#ffffff",
        display: "standalone",
        orientation: "portrait",
        scope: "/",
        start_url: "/",
        icons: [
          { src: "pwa-192x192.png", sizes: "192x192", type: "image/png" },
          { src: "pwa-512x512.png", sizes: "512x512", type: "image/png" },
          {
            src: "pwa-512x512.png",
            sizes: "512x512",
            type: "image/png",
            purpose: "any maskable",
          },
        ],
      },

      workbox: {
        // Precache the app shell — every build asset gets a versioned hash
        globPatterns: ["**/*.{js,css,html,ico,png,svg,woff2}"],

        // Runtime caching strategies per URL pattern
        runtimeCaching: [
          // ── Grades & academic data: stale-while-revalidate ──────────────
          // Show cached data instantly, silently refresh in background.
          // Student sees their grades even with no internet.
          {
            urlPattern: /^https:\/\/firestore\.googleapis\.com\/.*\/grades/,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "usiu-grades-cache",
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 7 }, // 7 days
            },
          },

          // ── Timetable: cache-first ───────────────────────────────────────
          // Timetable barely changes. Show cache, skip network unless stale.
          {
            urlPattern: /^https:\/\/firestore\.googleapis\.com\/.*\/timetable/,
            handler: "CacheFirst",
            options: {
              cacheName: "usiu-timetable-cache",
              expiration: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },

          // ── Fee data: network-first ──────────────────────────────────────
          // Fees must be accurate. Always try network, fall back to cache.
          {
            urlPattern: /^https:\/\/firestore\.googleapis\.com\/.*\/fees/,
            handler: "NetworkFirst",
            options: {
              cacheName: "usiu-fees-cache",
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 },
            },
          },

          // ── Google Fonts: cache-first, long TTL ─────────────────────────
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com/,
            handler: "CacheFirst",
            options: {
              cacheName: "usiu-fonts-cache",
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },

          // ── Firebase Auth: network-only ──────────────────────────────────
          // Never cache auth tokens — security risk.
          {
            urlPattern: /^https:\/\/identitytoolkit\.googleapis\.com/,
            handler: "NetworkOnly",
          },
        ],
      },
    }),
  ],
});
