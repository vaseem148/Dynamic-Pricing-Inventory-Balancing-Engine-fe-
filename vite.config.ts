import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import react from '@vitejs/plugin-react';
import { nitro } from 'nitro/vite';
import { defineConfig } from 'vitest/config';

// The order matters: Start first, then the server build, then React.
export default defineConfig(({ mode }) => ({
  resolve: { tsconfigPaths: true },
  server: { port: 3020, strictPort: true },
  // With EXAMPLES=1 the site answers /api by itself, from src/examples. Without it they are not even in the build.
  define: { __EXAMPLES__: JSON.stringify(mode === 'test' || process.env.EXAMPLES === '1') },
  // MapLibre is an ES module that only runs in the browser; the server build must not try to load it from node_modules.
  ssr: { noExternal: ['maplibre-gl'] },
  plugins:
    mode === 'test'
      ? [react()]
      : [
          tanstackStart({ router: { routeFileIgnorePattern: '\\.test\\.' } }),
          nitro(),
          tailwindcss(),
          react(),
        ],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    css: false,
    restoreMocks: true,
  },
}));
