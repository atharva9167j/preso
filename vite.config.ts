import path from 'path';
import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, '.', '');
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
        // Serve index.html for all unknown paths so client-side routing works on refresh
        historyApiFallback: true,
      },
      plugins: [react()],
      define: {
        'process.env.GEMINI_API_KEY': JSON.stringify(env.GEMINI_API_KEY),
        'process.env.POLLINATIONS_PUBLIC_API_KEY': JSON.stringify(env.VITE_POLLINATIONS_PUBLIC_API_KEY),
        'process.env.PEXELS_API_KEY': JSON.stringify(env.VITE_PEXELS_API_KEY)
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
          'dom-to-pptx': path.resolve(__dirname, 'node_modules/dom-to-pptx/dist/dom-to-pptx.bundle.js')
        }
      },
      optimizeDeps: {
        exclude: ['dom-to-pptx'],
      },
    };
});

