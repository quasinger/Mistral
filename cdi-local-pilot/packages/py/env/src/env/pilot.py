from typing import Literal

from env._base import BaseEnv


class Env(BaseEnv):
    cdi_model: str = "mistral-small-latest"
    cdi_prompt_version: str = "cdi-pilot-1"
    cdi_runner: Literal["durable", "inline"] = "durable"
    cdi_workflow_timeout_seconds: float = 120.0


env = Env()
