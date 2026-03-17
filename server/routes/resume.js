import { verifyToken } from './auth.js';
import { getUserById, updateResume } from '../data/store.js';

export default async function resumeRoutes(fastify) {
  // Upload resume
  fastify.post('/upload', async (request, reply) => {
    try {
      const decoded = verifyToken(request);
      const data = await request.file();

      if (!data) {
        return reply.status(400).send({ error: 'No file uploaded' });
      }

      const buffer = await data.toBuffer();
      const fileName = data.filename;
      let text = '';

      if (fileName.endsWith('.txt')) {
        text = buffer.toString('utf-8');
      } else if (fileName.endsWith('.pdf')) {
        try {
          const pdfParse = (await import('pdf-parse')).default;
          const pdfData = await pdfParse(buffer);
          text = pdfData.text;
        } catch (e) {
          console.error('PDF parse error:', e);
          return reply.status(400).send({ error: 'Failed to parse PDF. Try uploading a TXT file.' });
        }
      } else {
        return reply.status(400).send({ error: 'Only PDF and TXT files are supported' });
      }

      if (!text.trim()) {
        return reply.status(400).send({ error: 'Could not extract text from file' });
      }

      const user = updateResume(decoded.id, text.trim(), fileName);

      return {
        success: true,
        fileName: user.resumeFileName,
        uploadedAt: user.resumeUploadedAt,
        textLength: user.resumeText.length,
      };
    } catch (err) {
      if (err.message === 'No token provided') {
        return reply.status(401).send({ error: 'Unauthorized' });
      }
      console.error('Upload error:', err);
      return reply.status(500).send({ error: 'Upload failed' });
    }
  });

  // Get resume status
  fastify.get('/', async (request, reply) => {
    try {
      const decoded = verifyToken(request);
      const user = getUserById(decoded.id);

      return {
        hasResume: !!user.resumeText,
        fileName: user.resumeFileName,
        uploadedAt: user.resumeUploadedAt,
        textPreview: user.resumeText ? user.resumeText.substring(0, 200) + '...' : null,
      };
    } catch {
      return reply.status(401).send({ error: 'Unauthorized' });
    }
  });
}
