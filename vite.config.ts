import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react-swc';
import tailwindcss from '@tailwindcss/vite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      'react-router-dom': path.resolve(__dirname, './src/lib/react-router-dom-proxy.tsx'),
      'react-router-dom-original': 'react-router-dom',
    },
  },
  server: {
    host: '::',
    port: 8080,
    proxy: {
      '/apify-api': {
        target: 'https://api.apify.com',
        changeOrigin: true,
        rewrite: (reqPath) => reqPath.replace(/^\/apify-api/, ''),
      },
    },
  },
  define: {
    __ROUTE_MESSAGING_ENABLED__: JSON.stringify(
      process.env.VITE_ENABLE_ROUTE_MESSAGING !== 'false'
    ),
  },
});
