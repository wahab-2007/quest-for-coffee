import { defineConfig } from 'vite';

export default defineConfig({
  base: '/quest-for-coffee/',
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          walkthroughs: ['./src/curriculum/walkthroughs/index.js'],
          curriculum: ['./src/curriculum/index.js'],
        },
      },
    },
  },
});
