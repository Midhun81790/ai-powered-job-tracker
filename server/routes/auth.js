import jwt from 'jsonwebtoken';
import { getUser } from '../data/store.js';

const JWT_SECRET = 'job-tracker-secret-key-2024';

export function verifyToken(request) {
  const authHeader = request.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new Error('No token provided');
  }
  const token = authHeader.split(' ')[1];
  return jwt.verify(token, JWT_SECRET);
}

export default async function authRoutes(fastify) {
  fastify.post('/login', async (request, reply) => {
    const { email, password } = request.body || {};

    if (!email || !password) {
      return reply.status(400).send({ error: 'Email and password are required' });
    }

    const user = getUser(email);
    if (!user || user.password !== password) {
      return reply.status(401).send({ error: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: '24h',
    });

    return {
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        hasResume: !!user.resumeText,
        resumeFileName: user.resumeFileName,
      },
    };
  });

  fastify.get('/me', async (request, reply) => {
    try {
      const decoded = verifyToken(request);
      const user = getUser(decoded.email);
      if (!user) return reply.status(404).send({ error: 'User not found' });

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        hasResume: !!user.resumeText,
        resumeFileName: user.resumeFileName,
      };
    } catch {
      return reply.status(401).send({ error: 'Unauthorized' });
    }
  });
}
