import { fileURLToPath, URL } from 'node:url'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'
import { defineConfig } from 'vitest/config'
import compress from './build/compress.ts'

const apiTarget = process.env.API_PROXY_TARGET ?? 'http://localhost:4000'

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // Compresses images and SVG files during the build.
    ViteImageOptimizer({
      png: { quality: 80 },
      jpeg: { quality: 80 },
      webp: { quality: 80 },
    }),
    compress(),
  ],
  build: {
    rolldownOptions: {
      output: {
        // Libraries change less often than app code, so browsers can cache them longer.
        codeSplitting: {
          groups: [
            { name: 'react', test: /node_modules[\\/](react|react-dom|scheduler|react-router)[\\/]/ },
            { name: 'redux', test: /node_modules[\\/](@reduxjs|redux|react-redux|immer|reselect)[\\/]/ },
            // Small pieces that several pages share travel together, not as dozens of tiny files.
            { name: 'shared', test: /[\\/]src[\\/]/, minShareCount: 3, includeDependenciesRecursively: false },
          ],
        },
      },
    },
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // The API appears under the same address as the app, as it does in production.
  server: { proxy: { '/api': { target: apiTarget, xfwd: true } } },
  preview: { proxy: { '/api': { target: apiTarget, xfwd: true } } },
  test: {
    environment: 'jsdom',
    include: ['src/**/*.Tests.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
  },
})
