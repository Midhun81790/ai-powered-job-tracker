import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { PromptTemplate } from '@langchain/core/prompts';
import { StringOutputParser } from '@langchain/core/output_parsers';
import dotenv from 'dotenv';

dotenv.config();

let model = null;
let chain = null;

function getChain() {
  if (chain) return chain;
  
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not set');
  }

  model = new ChatGoogleGenerativeAI({
    model: 'gemini-2.0-flash',
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.1,
  });

  const matchPromptTemplate = PromptTemplate.fromTemplate(`
You are an expert job matching AI. Analyze how well a candidate's resume matches a batch of job listings.

RESUME:
{resume}

JOB LISTINGS:
{jobs}

For EACH job, return a JSON object with:
- "jobId": the job ID
- "score": match score from 0 to 100
- "matchingSkills": array of skills from the resume that match the job (max 5)
- "experienceRelevance": one sentence about relevant experience
- "keywordsAlignment": one sentence about keyword alignment

Scoring guide:
- 80-100: Strong match - multiple key skills match, relevant experience
- 60-79: Good match - several skills match, some relevant experience
- 40-59: Moderate match - some skills overlap, partially relevant
- 20-39: Weak match - few matching skills
- 0-19: Poor match - almost no overlap

Return ONLY a valid JSON array. No markdown, no explanation, just the JSON array.
Example: [{{ "jobId": "123", "score": 75, "matchingSkills": ["React", "Node.js"], "experienceRelevance": "3 years relevant experience", "keywordsAlignment": "Good match on frontend keywords" }}]
`);

  chain = matchPromptTemplate.pipe(model).pipe(new StringOutputParser());
  return chain;
}

/**
 * Score jobs against a resume using LangChain
 * @param {string} resumeText - The user's resume text
 * @param {Array} jobs - Array of job objects
 * @returns {Array} Jobs with match scores and explanations
 */
export async function matchJobsWithResume(resumeText, jobs) {
  if (!resumeText || !jobs.length) {
    return jobs.map((j) => ({
      ...j,
      matchScore: 0,
      matchingSkills: [],
      experienceRelevance: 'Upload your resume to see match scores',
      keywordsAlignment: '',
    }));
  }

  if (!process.env.GEMINI_API_KEY) {
    console.log('No GEMINI_API_KEY found, using keyword-based matching');
    return keywordBasedMatch(resumeText, jobs);
  }

  const withTimeout = async (promise, ms, label) => {
    let timeoutId;
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms);
    });
    try {
      return await Promise.race([promise, timeoutPromise]);
    } finally {
      clearTimeout(timeoutId);
    }
  };

  // Process jobs in batches
  const BATCH_SIZE = 5;
  const results = [];
  const BATCH_TIMEOUT_MS = 6000;
  let aiDisabledForRequest = false;

  for (let i = 0; i < jobs.length; i += BATCH_SIZE) {
    const batch = jobs.slice(i, i + BATCH_SIZE);
    if (aiDisabledForRequest) {
      results.push(...keywordBasedMatch(resumeText, batch));
      continue;
    }

    const jobDescriptions = batch
      .map((j) => `[Job ID: ${j.id}] Title: ${j.title} | Company: ${j.company} | Skills: ${j.skills?.join(', ')} | Description: ${j.description?.substring(0, 300)}`)
      .join('\n\n');

    try {
      const activeChain = getChain();
      const response = await withTimeout(
        activeChain.invoke({
          resume: resumeText.substring(0, 2000), // Limit resume length
          jobs: jobDescriptions,
        }),
        BATCH_TIMEOUT_MS,
        'AI matching'
      );

      // Parse JSON response
      let parsed;
      try {
        // Clean the response - remove markdown code blocks if present
        let cleaned = response.trim();
        if (cleaned.startsWith('```')) {
          cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
        }
        parsed = JSON.parse(cleaned);
      } catch {
        console.error('Failed to parse AI match response:', response);
        parsed = [];
      }

      // Merge scores with job objects
      for (const job of batch) {
        const match = parsed.find((m) => m.jobId === job.id) || {};
        results.push({
          ...job,
          matchScore: Math.min(100, Math.max(0, match.score || 0)),
          matchingSkills: match.matchingSkills || [],
          experienceRelevance: match.experienceRelevance || 'Could not analyze',
          keywordsAlignment: match.keywordsAlignment || '',
        });
      }
    } catch (err) {
      console.error('AI matching error for batch:', err.message);
      // If the provider is quota/rate-limited, don't keep trying for every batch.
      const msg = String(err?.message || '');
      if (
        msg.includes('429') ||
        msg.toLowerCase().includes('quota') ||
        msg.toLowerCase().includes('timed out')
      ) {
        aiDisabledForRequest = true;
      }
      // Fallback to keyword matching for this batch
      const fallback = keywordBasedMatch(resumeText, batch);
      results.push(...fallback);
    }
  }

  return results;
}

/**
 * Fallback keyword-based matching when AI is unavailable
 */
function keywordBasedMatch(resumeText, jobs) {
  const resumeLower = resumeText.toLowerCase();
  const resumeWords = new Set(resumeLower.split(/\W+/).filter((w) => w.length > 2));

  return jobs.map((job) => {
    const jobText = `${job.title} ${job.description} ${(job.skills || []).join(' ')}`.toLowerCase();
    const jobWords = new Set(jobText.split(/\W+/).filter((w) => w.length > 2));

    // Calculate overlap
    const commonWords = [...jobWords].filter((w) => resumeWords.has(w));
    const matchingSkills = (job.skills || []).filter((s) =>
      resumeLower.includes(s.toLowerCase())
    );

    // Score based on keyword overlap
    const skillScore = matchingSkills.length * 15;
    const wordScore = Math.min(40, commonWords.length * 2);
    const score = Math.min(100, skillScore + wordScore);

    return {
      ...job,
      matchScore: score,
      matchingSkills: matchingSkills.slice(0, 5),
      experienceRelevance: matchingSkills.length > 0
        ? `Found ${matchingSkills.length} matching skills in your resume`
        : 'Limited skill overlap detected',
      keywordsAlignment: `${commonWords.length} keyword matches found`,
    };
  });
}
