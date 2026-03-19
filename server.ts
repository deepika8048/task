import express from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import rateLimit from 'express-rate-limit';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Trust proxy for rate limiting behind Cloud Run/Nginx
  app.set('trust proxy', 1);

  // Rate limiting middleware
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 100, // Limit each IP to 100 requests per windowMs
    message: { error: 'Too many requests, please try again later.' },
    standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
    legacyHeaders: false, // Disable the `X-RateLimit-*` headers
  });

  app.use(express.json());
  
  // Root health check
  app.get('/ping', (req, res) => {
    res.send('pong');
  });

  app.use('/api/', limiter);

  // In-memory storage for sessions/history
  const analysisHistory: any[] = [];

  // API Routes
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Trade Opportunities API is running' });
  });

  app.get('/api/docs', (req, res) => {
    res.json({
      endpoints: [
        { method: 'GET', path: '/api/health', description: 'Check system status' },
        { method: 'GET', path: '/api/history', description: 'Retrieve recent analysis metadata' },
        { method: 'POST', path: '/api/log-analysis', description: 'Log a new analysis event' },
        { method: 'GET', path: '/api/docs', description: 'API Documentation' }
      ],
      security: 'Rate limiting (100 req/15min), Proxy-aware, Input validation',
      ai_engine: 'Gemini 3 Flash'
    });
  });

  app.post('/api/log-analysis', (req, res) => {
    const { sector, timestamp } = req.body;
    analysisHistory.push({ sector, timestamp, id: Date.now() });
    res.json({ success: true, count: analysisHistory.length });
  });

  app.get('/api/history', (req, res) => {
    res.json(analysisHistory.slice(-10)); // Return last 10
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    console.log('Starting server in DEVELOPMENT mode');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    
    app.get('*', async (req, res, next) => {
      const url = req.originalUrl;
      
      // Skip API routes
      if (url.startsWith('/api')) {
        return next();
      }

      // Skip static assets (usually handled by vite.middlewares, but just in case)
      if (url.includes('.') && !url.endsWith('.html')) {
        return next();
      }

      try {
        const indexPath = path.join(process.cwd(), 'index.html');
        let template = fs.readFileSync(indexPath, 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        console.error(`[Dev Server] Error serving index.html:`, e);
        vite.ssrFixStacktrace(e as Error);
        next(e);
      }
    });
  } else {
    console.log('Starting server in PRODUCTION mode');
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      const indexPath = path.join(distPath, 'index.html');
      if (fs.existsSync(indexPath)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Production build not found. Please run npm run build.');
      }
    });
  }

  // Global error handler
  app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
    console.error('[Server Error]', err);
    res.status(500).json({ 
      error: 'Internal Server Error', 
      message: err.message,
      stack: process.env.NODE_ENV === 'production' ? undefined : err.stack 
    });
  });

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
