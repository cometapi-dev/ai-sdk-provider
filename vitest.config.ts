import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
  define: {
    __PACKAGE_VERSION__: JSON.stringify('1.0.0'),
  },
});
