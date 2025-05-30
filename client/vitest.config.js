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
      thresholds: {
        lines: 80,
        functions: 70,
        branches: 70,
        statements: 80
      },
      failOnError: false
    },
    deps: {
      inline: ['react-router-dom']
    },
    environmentOptions: {
      jsdom: {
        resources: 'usable'
      }
    },
    testTimeout: 10000,
    passWithNoTests: true,
    allowOnly: true,
    dangerouslyIgnoreUnhandledErrors: true
  }
}); 