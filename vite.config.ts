import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    proxy: {
      '/feed.php': {
        target: 'https://export.maxposter.ru',
        changeOrigin: true,
        timeout: 30000,
        proxyTimeout: 30000,
        rewrite: () => '/dealer-export/1983-38233.xml',
      },
    },
  },
  preview: {
    host: '0.0.0.0',
    port: 3000,
    allowedHosts: true,
    proxy: {
      '/feed.php': {
        target: 'https://export.maxposter.ru',
        changeOrigin: true,
        timeout: 30000,
        proxyTimeout: 30000,
        rewrite: () => '/dealer-export/1983-38233.xml',
      },
    },
  },
});
