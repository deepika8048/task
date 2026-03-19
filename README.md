# India Trade Insights API

A professional market analysis service that identifies trade opportunities in specific Indian sectors using AI-powered intelligence.

## Features
- **AI Analysis:** Powered by Gemini 3 Flash with live web search.
- **Sector Focus:** Specialized in Indian market dynamics, policies, and trends.
- **Security:** 
  - Rate limiting (100 requests / 15 mins).
  - Proxy-aware IP tracking.
  - Input validation.
- **Output:** Generates structured Markdown reports ready for export.

## Technical Stack
- **Frontend:** React 19, Tailwind CSS, Motion.
- **Backend:** Node.js, Express.
- **AI:** Google Gemini SDK (@google/genai).

## API Endpoints
- `GET /api/health`: Check system status.
- `GET /api/history`: Retrieve recent analysis metadata.
- `POST /api/log-analysis`: Log a new analysis event.

## Setup
1. Add your `GEMINI_API_KEY` to the AI Studio Secrets.
2. The application will automatically use the key for analysis.
3. Run `npm run dev` to start the full-stack environment.

## Developer Task Requirements
- [x] FastAPI (Node/Express equivalent)
- [x] Session management (In-memory history)
- [x] Rate limiting
- [x] Security best practices
- [x] Input validation
- [x] Gemini AI Integration
- [x] Web Search capability
- [x] Structured Markdown output
