import { defineConfig } from 'vite';

export default defineConfig({
  base: '/quest-for-coffee/',
  build: {
    target: 'es2022',
    rollupOptions: { output: { manualChunks: { curriculum: ['./src/curriculum/index.js'] } } },
  },
});
