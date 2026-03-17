# JobMatch AI — AI-Powered Job Tracker

A full-stack, AI-powered job tracking platform that unintelligently matches jobs with a user's resume and provides a deeply integrated AI assistant that can control UI filters in real time.

## 🌟 Live Demo
*(Instructed to provide Live Link as per assignment requirements - please deploy using Vercel/Render/Fly.io since this is a local build)*

---

## 🏗️ Architecture Diagram

```mermaid
graph TD
    %% Frontend Layer
    subgraph Frontend [React + Vite]
        UI[User Interface]
        AuthC[Auth Context]
        JobC[Job Context]
        FiltC[Filter Context]
        Chat[AI Chat Bubble]
        
        UI <--> AuthC
        UI <--> JobC
        UI <--> FiltC
        Chat <--> FiltC
    end
    
    %% Backend Layer
    subgraph Backend [Node.js + Fastify]
        API[API Router]
        Store[(In-Memory JSON Store)]
        
        subgraph Services
            AdZ[Adzuna Service]
            Match[LangChain Match Context]
            Asst[LangGraph Agent Context]
        end
        
        API <--> Store
        API <--> Services
    end
    
    %% External Services
    subgraph External [External APIs]
        Gemini[Google Gemini 2.0]
        Adzuna[Adzuna Job API]
    end
    
    %% Connections
    AuthC <--> |Auth API| API
    JobC <--> |Jobs API| API
    Chat <--> |Assistant API| API
    
    AdZ <--> |Fetch Jobs| Adzuna
    Match <--> |Match Resume| Gemini
    Asst <--> |Intent / Tools| Gemini
```

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v18+)
- Adzuna API Keys (Free at [developer.adzuna.com](https://developer.adzuna.com))
- Google Gemini API Key (or OpenAI/Anthropic with minor code changes)

### Local Setup

1. **Clone the repository**
   ```bash
   git clone <your-repo-link>
   cd ai-powered-job-tracker
   ```

2. **Set up Environment Variables**
   ```bash
   cp .env.example .env
   ```
   *Edit `.env` and add your `ADZUNA_APP_ID`, `ADZUNA_APP_KEY`, and `GEMINI_API_KEY`.*

3. **Install and Start Backend**
   ```bash
   cd server
   npm install
   npm run dev
   ```
   *Server runs on `http://localhost:3001`*

4. **Install and Start Frontend** (in a new terminal)
   ```bash
   cd client
   npm install
   npm run dev
   ```
   *Client runs on `http://localhost:5173`*

5. **Test Credentials**
   - Email: `test@gmail.com`
   - Password: `test@123`

---

## 🧠 AI Integration

### 1. LangChain Job Matching
The matching system uses LangChain with Gemini 2.0 Flash to score jobs against the user's uploaded resume (PDF or TXT).
- **Batch Processing**: Jobs are batched in groups of 5 to minimize API calls while maintaining speed.
- **Prompt Engineering**: The prompt strictly enforces a JSON array output.
- **Structured Output**: Returns `jobId`, `score` (0-100), `matchingSkills`, and two single-sentence explanations (`experienceRelevance`, `keywordsAlignment`).
- **Fallback Mechanism**: If the AI API fails (or keys are missing), the system falls back to a fast, local keyword-based matching algorithm.

### 2. LangGraph AI Assistant
The floating chat bubble is powered by a LangGraph state machine with the following nodes:
- `detectIntent`: Acts as the router, classifying the user's message into `search_jobs`, `update_filters`, `product_help`, or `general_chat`.
- `searchJobs`: Extracts filter criteria from natural language and outputs structured filter actions.
- `updateFilters`: Specifically handles direct filter manipulation commands.
- `productHelp`: Answers questions about the platform's features.
- `generalChat`: Handles greetings and small talk.

**Tool Calling / Action Dispatching**:
Instead of complex tool boundaries, the LangGraph nodes output structured JSON containing both a text `response` and an array of `filterActions` (e.g., `{"type": "SET_WORK_MODE", "value": "Remote"}`). The React frontend directly parses these actions and dispatches them to the `FilterContext`, creating a seamless, real-time UI update.

---

## 💡 UX & Design Decisions

### Smart Application Tracking (Popup Flow)
When a user clicks "Apply", they are redirected to the external job site. The application tracks this intent. 
**The approach:**
I used the browser's native `visibilitychange` event listener. When the user switches back to the JobMatch tab, the app detects that the document has become visible again and instantly triggers the "Did you apply?" popup.
- **Why this way?** It's computationally zero-cost, doesn't require polling, works across all modern browsers, and strikes exactly when the user's context switches back.
- **Edge cases:** Handled scenarios where the user returns without applying ("No, just browsing") or if they already applied ("Applied Earlier"). Both "Yes" and "Applied Earlier" trigger a status update in the Applications Dashboard.

### AI Assistant UI Choice: Floating Bubble
I chose **Option A: Floating chat bubble** over the sidebar.
- **Why?** It takes up zero permanent screen real estate, which is critical for a data-dense UI like a job feed. It's universally understood (intercom-style), natively mobile-friendly, and can be dismissed easily without shifting the entire page layout.

---

## 📈 Scalability

### Handling 100+ Jobs
- The LangChain matching batches jobs (5 at a time) to prevent token-limit errors and control API costs.
- React lists use standard mapping, but given the heavy DOM nodes (glassmorphism cards), the grid is fully responsive and supports flex-wrapping.
- API limits from Adzuna are respected by limiting fetches.

### Handling 10,000+ Users
- **Current Limitation**: The app uses an in-memory JSON store (`store.js`) as requested for simplicity. This will not scale past a single Node instance and memory limits.
- **Scale Path**: The `store.js` wrapper functions (`getUser`, `updateResume`, etc.) make it trivial to swap the storage engine to PostgreSQL or MongoDB without rewriting the route logic.
- **Stateless AI**: The LangGraph state is currently tied to the ephemeral session in the array, but could easily be pushed to Redis for distributed edge-processing.

---

## ⚠️ Tradeoffs & Future Improvements

1. **PDF Parsing Reliability**: `pdf-parse` is used to extract text. Heavily formatted or image-based PDFs will fail. **Improvement**: Integrate AWS Textract or Gemini's native multimodal file API for flawless extraction.
2. **In-Memory Store**: Data resets on server restart. **Improvement**: Add a real database (Supabase/PostgreSQL).
3. **Optimistic UI Updates**: The applications dashboard updates after the server responds. **Improvement**: Implement optimistic updates in React for zero-latency interactions.
4. **Pagination**: The Adzuna API call fetches 50 jobs at once. **Improvement**: Implement infinite scrolling and cursor-based pagination.
