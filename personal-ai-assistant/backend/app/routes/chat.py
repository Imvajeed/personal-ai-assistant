import logging

from fastapi import APIRouter, HTTPException
from google.genai._gaos.lib.compat_errors import GeminiNextGenAPIClientError

from app.schemas.chat import ChatRequest, ChatResponse
from app.services.ai_service import AIServiceConfigurationError, generate_reply


logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/chat", tags=["chat"])


@router.post("", response_model=ChatResponse)
def chat(request: ChatRequest) -> ChatResponse:
    try:
        reply = generate_reply(request.messages)
    except AIServiceConfigurationError as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except GeminiNextGenAPIClientError as error:
        logger.exception("The Gemini request failed.")
        raise HTTPException(
            status_code=502,
            detail="The AI service could not complete your request. Please try again.",
        ) from error
    except RuntimeError as error:
        logger.exception("The AI service returned an unusable response.")
        raise HTTPException(
            status_code=502,
            detail="The AI service returned an empty response. Please try again.",
        ) from error

    return ChatResponse(reply=reply)


@router.post("/clear")
def clear_chat() -> dict[str, str]:
    # Conversations are kept in the browser, so there is no server state to delete.
    return {"message": "There is no server-side conversation state to clear."}
