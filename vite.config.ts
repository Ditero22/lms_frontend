import type { UserConfig } from 'vite';
import type { UserConfig as VitestConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { fileURLToPath, URL } from 'node:url';

// Development-only: fixture mode. The live backend is on the Linux server.
// Proxied /api/v1 requests are relative; set env LMS_API_PROXY_TARGET to the
// Linux HTTPS origin when integrating with a backend release.
const apiProxyTarget = process.env.LMS_API_PROXY_TARGET;

const config = {
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    proxy: apiProxyTarget
      ? {
          '/api/v1': {
            target: apiProxyTarget,
            changeOrigin: true,
          },
        }
      : undefined,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // Immutable, fingerprinted public assets; HTML entry revalidated.
    assetsDir: 'assets',
    rollupOptions: {
      output: {
        assetFileNames: 'assets/[name]-[hash][extname]',
      },
    },
  },
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./src/test/setup.ts'],
    css: false,
  },
} satisfies UserConfig & Pick<VitestConfig, 'test'>;

export default config;
