import { verifyToken } from './auth.js';
import { getConversationHistory, addToConversationHistory } from '../data/store.js';
import { processMessage } from '../services/assistantService.js';

export default async function assistantRoutes(fastify) {
  fastify.post('/chat', async (request, reply) => {
    try {
      const decoded = verifyToken(request);
      const { message } = request.body || {};

      if (!message) {
        return reply.status(400).send({ error: 'Message is required' });
      }

      // Get conversation history
      const history = getConversationHistory(decoded.id);

      // Process with LangGraph
      const result = await processMessage(message, history);

      // Save to conversation history
      addToConversationHistory(decoded.id, { role: 'user', content: message });
      addToConversationHistory(decoded.id, { role: 'assistant', content: result.response });

      return {
        response: result.response,
        filterActions: result.filterActions,
        intent: result.intent,
      };
    } catch (err) {
      if (err.message === 'No token provided') {
        return reply.status(401).send({ error: 'Unauthorized' });
      }
      console.error('Assistant error:', err);
      return reply.status(500).send({ error: 'Assistant failed to respond' });
    }
  });

  // Clear conversation
  fastify.delete('/chat', async (request, reply) => {
    try {
      const decoded = verifyToken(request);
      const store = (await import('../data/store.js')).default;
      store.conversationHistory[decoded.id] = [];
      return { success: true };
    } catch {
      return reply.status(401).send({ error: 'Unauthorized' });
    }
  });
}
