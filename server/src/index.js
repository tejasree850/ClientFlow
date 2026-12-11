import { createApp } from './app.js';
import { connectDb } from './db.js';
import { config } from './config.js';

async function main() {
  await connectDb();
  console.log('[db] connected');
  const app = createApp();
  app.listen(config.port, () => {
    console.log(`[clientflow] API on :${config.port}/api, MCP on :${config.port}/mcp`);
  });
}

main().catch((err) => {
  console.error('[clientflow] failed to start:', err.message);
  process.exit(1);
});
