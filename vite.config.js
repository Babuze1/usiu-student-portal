// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'

// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react()],
// })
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
          // ── Supabase REST (grades, timetable, fees, etc.) ─────────────
          // stale-while-revalidate: show cached data instantly, refresh
          // in the background. Students keep seeing their grades even
          // with no internet.
          {
            urlPattern: /^https:\/\/[^/]+\.supabase\.co\/rest\/v1\/.*/,
            handler: "StaleWhileRevalidate",
            options: {
              cacheName: "usiu-supabase-rest",
              expiration: { maxEntries: 100, maxAgeSeconds: 60 * 60 * 24 },
            },
          },

          // ── Supabase Storage assets ───────────────────────────────────
          {
            urlPattern: /^https:\/\/[^/]+\.supabase\.co\/storage\/v1\/.*/,
            handler: "CacheFirst",
            options: {
              cacheName: "usiu-supabase-storage",
              expiration: { maxEntries: 50, maxAgeSeconds: 60 * 60 * 24 * 7 },
            },
          },

          // ── Supabase Auth: network-only ───────────────────────────────
          {
            urlPattern: /^https:\/\/[^/]+\.supabase\.co\/auth\/v1\/.*/,
            handler: "NetworkOnly",
          },

          // ── Supabase Realtime: network-only ───────────────────────────
          {
            urlPattern: /^wss:\/\/[^/]+\.supabase\.co\/realtime\/v1\/.*/,
            handler: "NetworkOnly",
          },

          // ── Google Fonts: cache-first, long TTL ───────────────────────
          {
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com/,
            handler: "CacheFirst",
            options: {
              cacheName: "usiu-fonts-cache",
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
    }),
  ],
});
