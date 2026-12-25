// Starts the built site on port 3020, or on PORT where a host sets one.
import { existsSync } from 'node:fs';

const server = new URL('../.output/server/index.mjs', import.meta.url);
if (!existsSync(server)) {
  console.error('There is no build yet. Run `pnpm build` first.');
  process.exit(1);
}
process.env.PORT ??= '3020';
await import(server.href);
