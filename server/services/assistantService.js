import { ChatGoogleGenerativeAI } from '@langchain/google-genai';
import { StateGraph, Annotation, END, START } from '@langchain/langgraph';
import { HumanMessage, AIMessage, SystemMessage } from '@langchain/core/messages';
import dotenv from 'dotenv';

dotenv.config();

let model = null;

function getModel() {
  if (model) return model;
  
  if (!process.env.GEMINI_API_KEY) {
    throw new Error('GEMINI_API_KEY is not set');
  }

  model = new ChatGoogleGenerativeAI({
    model: 'gemini-2.0-flash',
    apiKey: process.env.GEMINI_API_KEY,
    temperature: 0.3,
  });
  
  return model;
}

// Define the graph state
const GraphState = Annotation.Root({
  messages: Annotation({
    reducer: (prev, next) => [...prev, ...next],
    default: () => [],
  }),
  userMessage: Annotation({ reducer: (_, next) => next, default: () => '' }),
  intent: Annotation({ reducer: (_, next) => next, default: () => '' }),
  response: Annotation({ reducer: (_, next) => next, default: () => '' }),
  filterActions: Annotation({ reducer: (_, next) => next, default: () => [] }),
  searchResults: Annotation({ reducer: (_, next) => next, default: () => null }),
});

// Node 1: Detect intent from user message
async function detectIntent(state) {
  const systemPrompt = `You are an intent classifier for a job tracking platform. Classify the user's message into ONE of these intents:

1. "search_jobs" - User wants to find/search for specific jobs (e.g., "Show me React jobs", "Find ML engineer roles")
2. "update_filters" - User wants to change UI filters (e.g., "Show only remote jobs", "Filter by last 24 hours", "Clear all filters")
3. "product_help" - User asks about how to use the platform (e.g., "Where can I see my applications?", "How do I upload my resume?")
4. "general_chat" - General conversation, greetings, or anything else

Reply with ONLY the intent string. Nothing else.`;

  const activeModel = getModel();
  const response = await activeModel.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(state.userMessage),
  ]);

  const intent = response.content.trim().toLowerCase().replace(/[^a-z_]/g, '');
  const validIntents = ['search_jobs', 'update_filters', 'product_help', 'general_chat'];

  return {
    intent: validIntents.includes(intent) ? intent : 'general_chat',
    messages: [new HumanMessage(state.userMessage)],
  };
}

// Node 2a: Handle job search
async function searchJobs(state) {
  const systemPrompt = `You are a job search assistant. The user wants to find jobs. Extract search criteria from their message and provide a helpful response.

Parse the user's request and return a JSON object with:
- "response": A friendly message acknowledging what you'll search for
- "filters": An object with any of these fields (only include fields mentioned by the user):
  - "role": job title or role to search for (string)
  - "skills": array of specific technologies/skills mentioned
  - "location": city or region
  - "workMode": "Remote", "Hybrid", or "On-site"
  - "jobType": "Full-time", "Part-time", "Contract", or "Internship"
  - "datePosted": "24h", "week", or "month"
  - "matchScore": "high", "medium", or "all"

Return ONLY valid JSON. No markdown.`;

  const activeModel = getModel();
  const response = await activeModel.invoke([
    new SystemMessage(systemPrompt),
    ...state.messages.slice(-6),
  ]);

  let parsed;
  try {
    let cleaned = response.content.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }
    parsed = JSON.parse(cleaned);
  } catch {
    parsed = {
      response: "I'll help you find relevant jobs! Let me search for those.",
      filters: {},
    };
  }

  // Convert parsed filters to filter actions
  const filterActions = [];
  const f = parsed.filters || {};

  if (f.role) filterActions.push({ type: 'SET_ROLE', value: f.role });
  if (f.skills) filterActions.push({ type: 'SET_SKILLS', value: f.skills });
  if (f.location) filterActions.push({ type: 'SET_LOCATION', value: f.location });
  if (f.workMode) filterActions.push({ type: 'SET_WORK_MODE', value: f.workMode });
  if (f.jobType) filterActions.push({ type: 'SET_JOB_TYPE', value: f.jobType });
  if (f.datePosted) filterActions.push({ type: 'SET_DATE_POSTED', value: f.datePosted });
  if (f.matchScore) filterActions.push({ type: 'SET_MATCH_SCORE', value: f.matchScore });

  return {
    response: parsed.response || "I'll search for those jobs now!",
    filterActions,
    messages: [new AIMessage(parsed.response || "I'll search for those jobs now!")],
  };
}

// Node 2b: Handle filter updates
async function updateFilters(state) {
  const systemPrompt = `You are a UI filter controller for a job tracking platform. The user wants to change filters.

Available filter actions (return as a JSON array of action objects):
- {"type": "SET_ROLE", "value": "search term"} - Set role/title search
- {"type": "SET_SKILLS", "value": ["React", "Node.js"]} - Set skills filter
- {"type": "SET_LOCATION", "value": "city name"} - Set location filter
- {"type": "SET_WORK_MODE", "value": "Remote|Hybrid|On-site|All"} - Set work mode
- {"type": "SET_JOB_TYPE", "value": "Full-time|Part-time|Contract|Internship|All"} - Set job type
- {"type": "SET_DATE_POSTED", "value": "24h|week|month|all"} - Set date filter
- {"type": "SET_MATCH_SCORE", "value": "high|medium|all"} - Set match score filter
- {"type": "CLEAR_ALL"} - Clear all filters

Return JSON: {"response": "your message", "actions": [array of filter actions]}
Return ONLY valid JSON. No markdown.`;

  const activeModel = getModel();
  const response = await activeModel.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(state.userMessage),
  ]);

  let parsed;
  try {
    let cleaned = response.content.trim();
    if (cleaned.startsWith('```')) {
      cleaned = cleaned.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
    }
    parsed = JSON.parse(cleaned);
  } catch {
    parsed = {
      response: "I've updated the filters for you!",
      actions: [],
    };
  }

  return {
    response: parsed.response || "Filters updated!",
    filterActions: parsed.actions || [],
    messages: [new AIMessage(parsed.response || "Filters updated!")],
  };
}

// Node 2c: Handle product help
async function productHelp(state) {
  const systemPrompt = `You are a helpful assistant for an AI-powered job tracking platform. Answer the user's question about how to use the platform.

Platform features:
1. **Job Feed**: Browse jobs with match scores based on your resume. Use filters to narrow down results.
2. **Resume Upload**: Click the profile icon in the navbar to upload or update your resume (PDF or TXT). Only one resume per account.
3. **Job Matching**: After uploading your resume, every job gets an AI match score (0-100%). Green (>70%) = great match, Yellow (40-70%) = moderate, Gray (<40%) = low match.
4. **Apply**: Click "Apply" on a job card to open the application page. When you return, you'll be asked if you applied.
5. **Application Tracking**: View all your applications in the "Applications" dashboard. Track status: Applied → Interview → Offer/Rejected.
6. **AI Assistant (this chat)**: Ask me to search jobs ("find React developer roles"), update filters ("show only remote jobs"), or get help.
7. **Filters**: Use the filter panel on the left to filter by role, skills, date posted, job type, work mode, location, and match score.

Be concise and helpful. Use markdown formatting.`;

  const activeModel = getModel();
  const response = await activeModel.invoke([
    new SystemMessage(systemPrompt),
    new HumanMessage(state.userMessage),
  ]);

  return {
    response: response.content,
    filterActions: [],
    messages: [new AIMessage(response.content)],
  };
}

// Node 2d: General chat
async function generalChat(state) {
  const systemPrompt = `You are a friendly AI assistant for a job tracking platform. Respond naturally to the user. If they seem to want job-related help, gently guide them to use specific commands like:
- "Find [role] jobs" to search
- "Show only remote jobs" to filter
- "How do I upload my resume?" for help

Keep responses concise and friendly.`;

  const activeModel = getModel();
  const response = await activeModel.invoke([
    new SystemMessage(systemPrompt),
    ...state.messages.slice(-6),
  ]);

  return {
    response: response.content,
    filterActions: [],
    messages: [new AIMessage(response.content)],
  };
}

// Conditional routing based on intent
function routeByIntent(state) {
  switch (state.intent) {
    case 'search_jobs':
      return 'searchJobs';
    case 'update_filters':
      return 'updateFilters';
    case 'product_help':
      return 'productHelp';
    default:
      return 'generalChat';
  }
}

// Build the LangGraph
function buildGraph() {
  const graph = new StateGraph(GraphState)
    .addNode('detectIntent', detectIntent)
    .addNode('searchJobs', searchJobs)
    .addNode('updateFilters', updateFilters)
    .addNode('productHelp', productHelp)
    .addNode('generalChat', generalChat)
    .addEdge(START, 'detectIntent')
    .addConditionalEdges('detectIntent', routeByIntent, {
      searchJobs: 'searchJobs',
      updateFilters: 'updateFilters',
      productHelp: 'productHelp',
      generalChat: 'generalChat',
    })
    .addEdge('searchJobs', END)
    .addEdge('updateFilters', END)
    .addEdge('productHelp', END)
    .addEdge('generalChat', END);

  return graph.compile();
}

let compiledGraph = null;

export async function processMessage(userMessage, conversationHistory = []) {
  if (!process.env.GEMINI_API_KEY) {
    return {
      response: "I need a Gemini API key to work! Please add GEMINI_API_KEY to your .env file.",
      filterActions: [],
    };
  }

  if (!compiledGraph) {
    compiledGraph = buildGraph();
  }

  // Convert conversation history to LangChain messages
  const messages = conversationHistory.map((m) =>
    m.role === 'user' ? new HumanMessage(m.content) : new AIMessage(m.content)
  );

  const result = await compiledGraph.invoke({
    messages,
    userMessage,
  });

  return {
    response: result.response,
    filterActions: result.filterActions || [],
    intent: result.intent,
  };
}
