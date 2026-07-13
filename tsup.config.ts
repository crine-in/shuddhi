import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/index.ts'],
  format: ['esm', 'cjs'],
  dts: true,
  splitting: false,
  sourcemap: true,
  clean: true,
  shims: true,
  minify: false,
  external: ['@hono/node-server', '@hono/zod-openapi', '@scalar/hono-api-reference', 'dotenv', 'hono', 'zod'],
});
