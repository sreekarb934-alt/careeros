import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { config } from './config/env.js';
import { apiRouter } from './routes/api.js';
import { aiService } from './services/ai/index.js';
import { storageProvider } from './services/persistence/index.js';

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

app.use('/api', apiRouter);

// Serve Vite production bundle when built
const distDir = path.resolve(process.cwd(), 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(config.port, '0.0.0.0', () => {
  console.log(
    `[NEXTPATH] Server listening on http://localhost:${config.port} (AI=${aiService.providerType}, Persistence=${storageProvider.mode})`
  );
});
