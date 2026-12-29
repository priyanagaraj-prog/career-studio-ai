# Career Studio AI
Understand your potential. Engineer your next opportunity.

## Problem and objective
Students often cannot tell how well a resume fits a job. This app estimates the fit, shows gaps without inventing qualifications, and suggests what to do next.

## Features
Resume text or PDF input, job comparison, score breakdown, detailed feedback, roadmap, interview questions, chat, local history, print to PDF.

## Architecture and stack
`public/` (HTML, CSS, vanilla JS, PDF.js) calls `api/analyze` and `api/chat` (Vercel functions) which use `lib/core.js` (system prompt, JSON schema, validation) and Gemini through `@google/genai`. The API key stays on the server. `dev.js` runs the app locally. `tests/` holds five synthetic pairs.

## Run on Windows (PowerShell)
Install Node.js LTS and Git. Create a key at https://aistudio.google.com/apikey.

    cd career-studio-ai
    npm install
    Copy-Item .env.example .env
    notepad .env        # paste your key, save
    npm test
    npm run dev         # open http://localhost:3000

## Manual test checklist (needs a key)
Analyze each pair in tests/test-cases.json. Upload a text PDF. Ask a chat question. Reload, then open and delete history entries. Print a report. Narrow the window to phone width.

## GitHub
Create an empty repository named career-studio-ai at https://github.com/new, then:

    git init
    git add .
    git status          # .env must NOT be listed
    git commit -m "Career Studio AI"
    git branch -M main
    git remote add origin https://github.com/YOUR_USERNAME/career-studio-ai.git
    git push -u origin main

## Deploy on Vercel
Sign in at https://vercel.com with GitHub, choose Add New > Project, import the repository, keep preset "Other", add environment variables GEMINI_API_KEY and GEMINI_MODEL, then Deploy. Redeploy after changing variables.

## Limitations and future work
AI output can be wrong. Scanned PDFs are not read. The rate limit is per server instance. History is per browser. Personal details in the resume are sent to Google; free-tier data may be used by Google, so test with synthetic resumes. Future: OCR, accounts, stronger rate limiting.
