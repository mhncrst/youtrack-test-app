import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // This helps Vite resolve Ring UI imports
      '@jetbrains/ring-ui': '@jetbrains/ring-ui/dist/ring-ui.js'
    }
  },
  css: {
    preprocessorOptions: {
      less: {
        javascriptEnabled: true,
      }
    }
  }
});