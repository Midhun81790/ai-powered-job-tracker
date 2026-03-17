import Fastify from 'fastify';
import cors from '@fastify/cors';
import multipart from '@fastify/multipart';
import dotenv from 'dotenv';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

// Load environment variables from the repo root when running locally.
// (When started from `server/`, the default dotenv lookup would miss `../.env`.)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootEnvPath = path.resolve(__dirname, '../.env');
dotenv.config({ path: fs.existsSync(rootEnvPath) ? rootEnvPath : undefined });

const fastify = Fastify({ logger: true });

// Register plugins
await fastify.register(cors, {
  origin: true,
  credentials: true,
});

await fastify.register(multipart, {
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
});

// Register routes
const { default: authRoutes } = await import('./routes/auth.js');
const { default: jobRoutes } = await import('./routes/jobs.js');
const { default: resumeRoutes } = await import('./routes/resume.js');
const { default: applicationRoutes } = await import('./routes/applications.js');
const { default: assistantRoutes } = await import('./routes/assistant.js');

fastify.register(authRoutes, { prefix: '/api/auth' });
fastify.register(jobRoutes, { prefix: '/api' });
fastify.register(resumeRoutes, { prefix: '/api/resume' });
fastify.register(applicationRoutes, { prefix: '/api/applications' });
fastify.register(assistantRoutes, { prefix: '/api/assistant' });

// Health check
fastify.get('/api/health', async () => ({ status: 'ok' }));

const PORT = process.env.PORT || 3001;

try {
  await fastify.listen({ port: PORT, host: '0.0.0.0' });
  console.log(`Server running on http://localhost:${PORT}`);
} catch (err) {
  fastify.log.error(err);
  process.exit(1);
}
