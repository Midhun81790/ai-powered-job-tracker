import { verifyToken } from './auth.js';
import { getUserById } from '../data/store.js';
import { fetchJobs } from '../services/adzunaService.js';
import { matchJobsWithResume } from '../services/matchingService.js';

export default async function jobRoutes(fastify) {
  fastify.get('/jobs', async (request, reply) => {
    try {
      const decoded = verifyToken(request);
      const user = getUserById(decoded.id);

      const filters = {
        role: request.query.role || '',
        location: request.query.location || '',
        jobType: request.query.jobType || '',
        workMode: request.query.workMode || '',
        skills: request.query.skills ? request.query.skills.split(',') : [],
        datePosted: request.query.datePosted || '',
      };

      // Fetch jobs from Adzuna (or sample data)
      const jobs = await fetchJobs(filters);

      // Score with LangChain if user has resume
      const matchedJobs = await matchJobsWithResume(user?.resumeText, jobs);

      // Sort by match score descending
      matchedJobs.sort((a, b) => b.matchScore - a.matchScore);

      return {
        jobs: matchedJobs,
        total: matchedJobs.length,
        hasResume: !!user?.resumeText,
      };
    } catch (err) {
      if (err.message === 'No token provided') {
        return reply.status(401).send({ error: 'Unauthorized' });
      }
      console.error('Jobs fetch error:', err);
      return reply.status(500).send({ error: 'Failed to fetch jobs' });
    }
  });
}
