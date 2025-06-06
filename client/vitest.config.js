import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: ['./src/tests/setup.js'],
    css: true,
    include: ['./src/tests/**/*.{test,spec}.{js,jsx}'],
    coverage: {
      reporter: ['text', 'json', 'html'],
      exclude: ['node_modules/', 'src/tests/setup.js'],
    },
    environmentOptions: {
      jsdom: {
        resources: 'usable'
      }
    },
    testTimeout: 20000,
    passWithNoTests: true,
    threads: false,
    isolate: true,
    deps: {
      inline: [/\.css$/, /\.(png|jpe?g|gif|svg|ico)$/]
    }
  }
});
