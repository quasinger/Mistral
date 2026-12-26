from typing import TypeVar

from env.pilot import env as pilot_env
from mistralai.client.models import ResponseFormat
from mistralai.extra import response_format_from_pydantic_model
from pydantic import BaseModel
from utils.mistral import mistral_client, mistral_credential_configured

from .prompts import SYSTEM_PROMPT, priority_user_prompt, quality_user_prompt, similarity_user_prompt
from .schemas import PriorityInput, PriorityResult, QualityInput, QualityResult, SimilarityInput, SimilarityResult

ModelT = TypeVar("ModelT", bound=BaseModel)


class MistralConfigurationError(RuntimeError):
    pass


class MistralResponseError(RuntimeError):
    pass


async def _complete(model_class: type[ModelT], user_prompt: str) -> ModelT:
    if not mistral_credential_configured():
        raise MistralConfigurationError(
            "MISTRAL_API_KEY ist nicht gesetzt. Bitte lokal in der .env eintragen; der Key wird nicht im Chat benötigt."
        )
    client = mistral_client()
    response_format = ResponseFormat.model_validate(response_format_from_pydantic_model(model_class))
    try:
        response = await client.chat.complete_async(
            model=pilot_env.cdi_model,
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": user_prompt},
            ],
            temperature=0.1,
            response_format=response_format,
        )
        content = response.choices[0].message.content if response.choices else None
        if not content:
            raise MistralResponseError("Die Mistral API lieferte keinen Inhalt")
        if isinstance(content, list):
            content = "".join(getattr(chunk, "text", str(chunk)) for chunk in content)
        return model_class.model_validate_json(str(content))
    except MistralResponseError:
        raise
    except Exception as error:
        raise MistralResponseError(
            "Die Mistral-Antwort war ungültig oder der API-Aufruf ist fehlgeschlagen. "
            "Bitte lokale Modellkonfiguration, API-Kontingent und strukturiertes Antwortformat prüfen."
        ) from error


async def assess_quality(input_data: QualityInput, deterministic: list[dict]) -> QualityResult:
    return await _complete(
        QualityResult,
        quality_user_prompt(input_data.form_data, deterministic),
    )


async def assess_priority(input_data: PriorityInput) -> PriorityResult:
    return await _complete(PriorityResult, priority_user_prompt(input_data.form_data, input_data.weights))


async def assess_similarity(input_data: SimilarityInput) -> SimilarityResult:
    return await _complete(
        SimilarityResult,
        similarity_user_prompt(input_data.left.form_data, input_data.right.form_data),
    )
