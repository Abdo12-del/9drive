import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'
import path from 'node:path'

export default defineConfig({
  server: { host: '0.0.0.0', allowedHosts: true },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['app-icon.svg', 'app-icon-192.png', 'app-icon-512.png', 'app-icon-maskable-512.png'],
      manifest: {
        name: 'لَعِب — ألعاب جماعية',
        short_name: 'لَعِب',
        description: 'ألعاب جماعية وسوالف وتحديات مع أصحابك.',
        lang: 'ar',
        dir: 'rtl',
        theme_color: '#211a30',
        background_color: '#211a30',
        display: 'standalone',
        display_override: ['standalone', 'minimal-ui'],
        categories: ['games', 'entertainment'],
        prefer_related_applications: false,
        start_url: '/',
        scope: '/',
        orientation: 'portrait',
        icons: [
          { src: '/app-icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: '/app-icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          { src: '/app-icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: {
        navigateFallbackDenylist: [/^\/(auth|connected-accounts|files|folders|invites|provider-configs|public|storage|uploads)(\/|$)/],
        globPatterns: ['**/*.{js,css,html,svg,ico,png,jpg,jpeg,webp,woff2}'],
      },
    }),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
