import { v4 as uuidv4 } from 'uuid';
import { verifyToken } from './auth.js';
import { getApplications, addApplication, updateApplicationStatus } from '../data/store.js';

export default async function applicationRoutes(fastify) {
  // List applications
  fastify.get('/', async (request, reply) => {
    try {
      const decoded = verifyToken(request);
      const apps = getApplications(decoded.id);
      return apps.sort((a, b) => new Date(b.appliedAt) - new Date(a.appliedAt));
    } catch {
      return reply.status(401).send({ error: 'Unauthorized' });
    }
  });

  // Create application
  fastify.post('/', async (request, reply) => {
    try {
      const decoded = verifyToken(request);
      const { jobId, jobTitle, company, location, url, matchScore } = request.body || {};

      if (!jobTitle || !company) {
        return reply.status(400).send({ error: 'jobTitle and company are required' });
      }

      // Check if already applied
      const existing = getApplications(decoded.id).find((a) => a.jobId === jobId);
      if (existing) {
        return reply.status(409).send({ error: 'Already applied to this job', application: existing });
      }

      const app = {
        id: uuidv4(),
        userId: decoded.id,
        jobId: jobId || uuidv4(),
        jobTitle,
        company,
        location: location || '',
        url: url || '',
        matchScore: matchScore || 0,
        status: 'Applied',
        appliedAt: new Date().toISOString(),
        timeline: [{ status: 'Applied', timestamp: new Date().toISOString() }],
      };

      addApplication(app);
      return app;
    } catch (err) {
      if (err.message === 'No token provided') {
        return reply.status(401).send({ error: 'Unauthorized' });
      }
      return reply.status(500).send({ error: 'Failed to save application' });
    }
  });

  // Update application status
  fastify.patch('/:id', async (request, reply) => {
    try {
      const decoded = verifyToken(request);
      const { status } = request.body || {};
      const validStatuses = ['Applied', 'Interview', 'Offer', 'Rejected'];

      if (!validStatuses.includes(status)) {
        return reply.status(400).send({ error: `Status must be one of: ${validStatuses.join(', ')}` });
      }

      const app = updateApplicationStatus(request.params.id, decoded.id, status);
      if (!app) {
        return reply.status(404).send({ error: 'Application not found' });
      }

      return app;
    } catch {
      return reply.status(401).send({ error: 'Unauthorized' });
    }
  });
}
