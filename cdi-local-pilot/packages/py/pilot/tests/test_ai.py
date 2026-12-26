from types import SimpleNamespace

import pytest
from cdi_pilot import ai
from cdi_pilot.schemas import QualityInput, QualityResult


@pytest.mark.asyncio
async def test_inline_runner_uses_strict_structured_response(monkeypatch: pytest.MonkeyPatch) -> None:
    captured = {}
    expected = QualityResult(summary="Strukturiert", findings=[], completeness="complete", plausibility="plausible")

    class Chat:
        async def complete_async(self, **kwargs):
            captured.update(kwargs)
            return SimpleNamespace(choices=[SimpleNamespace(message=SimpleNamespace(content=expected.model_dump_json()))])

    monkeypatch.setattr(ai, "mistral_credential_configured", lambda: True)
    monkeypatch.setattr(ai, "mistral_client", lambda: SimpleNamespace(chat=Chat()))
    result = await ai.assess_quality(QualityInput(demand_id="demo", version=1, form_data={"title": "Demo"}), [])
    assert result == expected
    assert captured["model"] == ai.pilot_env.cdi_model
    assert captured["response_format"] is not None
    assert captured["temperature"] == 0.1


@pytest.mark.asyncio
async def test_missing_credential_is_a_safe_configuration_error(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setattr(ai, "mistral_credential_configured", lambda: False)
    with pytest.raises(ai.MistralConfigurationError, match="MISTRAL_API_KEY"):
        await ai.assess_quality(QualityInput(demand_id="demo", version=1, form_data={}), [])


@pytest.mark.asyncio
async def test_sdk_error_does_not_leak_credential_material(monkeypatch: pytest.MonkeyPatch) -> None:
    class Chat:
        async def complete_async(self, **kwargs):
            raise RuntimeError("secret-token-material")

    monkeypatch.setattr(ai, "mistral_credential_configured", lambda: True)
    monkeypatch.setattr(ai, "mistral_client", lambda: SimpleNamespace(chat=Chat()))
    with pytest.raises(ai.MistralResponseError) as error:
        await ai.assess_quality(QualityInput(demand_id="demo", version=1, form_data={}), [])
    assert "secret-token-material" not in str(error.value)
