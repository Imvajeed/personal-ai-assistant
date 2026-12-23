# Backend

This folder contains the Python API. The browser sends the conversation to
FastAPI, and FastAPI calls Gemini using the secret key stored on the server.

## Set up on Windows

Open PowerShell in this folder:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
Copy-Item .env.example .env
```

Create a Gemini API key at https://aistudio.google.com/apikey, then open `.env`
and replace `your-google-ai-studio-api-key` with your key. Never put the key in
the frontend. Free-tier availability and usage limits depend on your account
and selected model.

Start the backend:

```powershell
uvicorn app.main:app --reload
```

The API is available at `http://localhost:8000`; interactive API documentation
is at `http://localhost:8000/docs`.
