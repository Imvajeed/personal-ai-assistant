# Personal AI Assistant

A beginner-friendly chatbot project. React draws the chat page, FastAPI safely
connects to Gemini, and the browser keeps the current conversation in memory.
The Gemini key stays in the backend and is never sent to React.

## Project map

```text
personal-ai-assistant/
├── backend/       Python API and Gemini connection
├── frontend/      React website
└── .gitignore
```

## Run it on Windows

You need Python 3.10+ and Node.js 18+ installed. Node.js is used only for the
React development tools; all backend and AI API work is done in Python.

### 1. Configure the Python backend

Open a PowerShell terminal in `personal-ai-assistant\backend`:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Create a Gemini API key at https://aistudio.google.com/apikey. Edit
`backend\.env` and put it after `GEMINI_API_KEY=`. The default model is
`gemini-3.5-flash-lite`; you can change it with `GEMINI_MODEL`. Keep `.env` private.
Gemini API free-tier availability and usage limits depend on your account and
the model you choose.

If PowerShell says scripts are disabled, activate the environment for just this
terminal with:

```powershell
Set-ExecutionPolicy -Scope Process -ExecutionPolicy Bypass
.\.venv\Scripts\Activate.ps1
```

Start the API (leave this terminal open):

```powershell
uvicorn app.main:app --reload
```

Check `http://localhost:8000/health` in a browser. The API docs are at
`http://localhost:8000/docs`.

### 2. Start the React website

Open a **second** PowerShell terminal in `personal-ai-assistant\frontend`:

```powershell
npm install
npm run dev
```

Open the local address Vite prints (usually `http://localhost:5173`). Keep both
terminals running while you use the chat.

## How a chat message travels

1. React adds your message to the conversation shown on the page.
2. `src/services/chatApi.js` sends the conversation to `POST /api/chat`.
3. FastAPI checks that messages have valid roles and reasonable lengths.
4. `app/services/ai_service.py` adds the assistant's instructions and sends the
   conversation to Gemini's Interactions API with the server-only API key.
5. FastAPI returns the reply, and React adds it to the page.

The browser sends earlier messages again on each turn. That is how the AI gets
context; the backend does not keep a conversation database. **New chat** clears
the browser's current conversation.

## What the main files do

- `backend/app/main.py`: creates the FastAPI application, CORS rules, and status
  endpoints.
- `backend/app/routes/chat.py`: receives chat requests and turns service errors
  into safe HTTP errors.
- `backend/app/schemas/chat.py`: checks message shape, roles, and size limits.
- `backend/app/services/ai_service.py`: builds the friendly system prompt,
  maps conversation turns, and calls Gemini.
- `backend/app/core/config.py`: reads settings from `backend/.env`.
- `backend/requirements.txt`: lists Python packages.
- `frontend/src/App.jsx`: displays the interface and manages chat/loading/error
  state with React hooks.
- `frontend/src/services/chatApi.js`: keeps HTTP communication in one place.
- `frontend/src/index.css`: styles the responsive interface with Tailwind
  utilities and custom CSS.
- `frontend/package.json`: lists React, Vite, Tailwind CSS, and icon packages.

## Four useful words

- **LLM**: a large language model, software trained to understand and produce
  text.
- **Prompt**: instructions or a question given to the model. The system prompt
  describes how this assistant should behave.
- **API**: a defined way for two programs to talk. Here, React talks to FastAPI,
  and FastAPI talks to Gemini.
- **Chatbot**: the whole chat experience: the screen, message handling, context,
  and the AI model working together.

## Debugging tips

- **Backend won't start:** activate `.venv`, install `requirements.txt`, and
  check that the terminal is in `backend`.
- **Missing-key error:** confirm `backend/.env` exists and has a real
  `GEMINI_API_KEY`; restart Uvicorn after changing it.
- **Gemini authentication/model error:** check that the key is valid and that
  `GEMINI_MODEL` is available to your account. Check AI Studio for current
  account, billing, and model limits.
- **Browser says it cannot reach the backend:** make sure Uvicorn is running at
  `http://localhost:8000`.
- **CORS error:** the website's address must match `FRONTEND_ORIGIN` in
  `backend/.env` (default `http://localhost:5173`); restart Uvicorn after edits.
- **Frontend won't start:** check that Node.js is installed, then run
  `npm install` inside `frontend`.
- **Invalid request / message too long:** each message is limited to 4,000
  characters, and each conversation to 20 messages and 16,000 total characters.

The API can be checked without a Gemini key at `/health`. To test actual AI
responses, add a valid Gemini API key to `backend/.env` and send a message from
the website or the interactive API docs.
