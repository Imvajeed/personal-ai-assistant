from google import genai

from app.core.config import GEMINI_API_KEY, GEMINI_MODEL
from app.schemas.chat import ChatMessage


SYSTEM_PROMPT = """You are a friendly, conversational personal AI assistant.
Explain difficult ideas in simple language and use practical examples when helpful.
Answer programming questions clearly. Use the conversation history to understand
follow-up questions. Do not invent facts; say when you are unsure or do not know."""


class AIServiceConfigurationError(Exception):
    """Raised when the server is missing the settings needed to call Gemini."""


def generate_reply(messages: list[ChatMessage]) -> str:
    if not GEMINI_API_KEY:
        raise AIServiceConfigurationError(
            "The server is missing its Gemini API key. Add it to backend/.env."
        )

    # Gemini calls assistant replies "model_output"; user messages are "user_input".
    conversation = [
        {
            "type": "user_input" if message.role == "user" else "model_output",
            "content": [{"type": "text", "text": message.content}],
        }
        for message in messages
    ]

    with genai.Client(api_key=GEMINI_API_KEY) as client:
        response = client.interactions.create(
            model=GEMINI_MODEL,
            input=conversation,
            system_instruction=SYSTEM_PROMPT,
            store=False,
        )

    reply = (response.output_text or "").strip()
    if not reply:
        raise RuntimeError("Gemini returned an empty response.")

    return reply
