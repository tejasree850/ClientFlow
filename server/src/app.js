import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import api from './routes/api.js';
import { mountMcp } from './mcp.js';
import { config } from './config.js';

export function createApp() {
  const app = express();
  app.set('trust proxy', 1);
  app.use(helmet());
  app.use(
    cors({
      origin: config.corsOrigins.includes('*') ? true : config.corsOrigins,
      exposedHeaders: ['Mcp-Session-Id'],
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.get('/', (_req, res) =>
    res.json({ name: 'ClientFlow API', health: '/api/health', api: '/api', mcp: '/mcp (POST, Streamable HTTP)' })
  );
  app.use('/api', api);
  mountMcp(app);

  app.use((req, res) => res.status(404).json({ error: `No route for ${req.method} ${req.path}` }));
  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    if (err.type === 'entity.parse.failed') return res.status(400).json({ error: 'Request body is not valid JSON' });
    if (err.name === 'ValidationError') return res.status(400).json({ error: err.message });
    const status = err.status || 500;
    if (status >= 500) console.error(err);
    res.status(status).json({ error: status >= 500 ? 'Internal server error' : err.message, details: err.details });
  });
  return app;
}
