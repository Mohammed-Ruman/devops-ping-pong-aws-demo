import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the page calls /api on the Vite server, which forwards to Spring Boot.
// In Docker, Nginx does the same; on AWS, CloudFront routes /api/* to the load balancer.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': {
        target: process.env.API_TARGET || 'http://localhost:8080',
        changeOrigin: true,
      },
    },
  },
});
