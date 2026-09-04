from openai import OpenAI

from app.core.config import settings
from app.core.prompts import HEALTHMATE_SYSTEM_PROMPT


class OpenRouterProvider:

    def __init__(self):
        self.client = OpenAI(
            api_key=settings.OPENROUTER_API_KEY,
            base_url="https://openrouter.ai/api/v1"
        )

    def generate_response_stream(
        self,
        conversation_history: list[dict]
    ):
        messages = [
            {
                "role": "system",
                "content": HEALTHMATE_SYSTEM_PROMPT
            }
        ]

        for message in conversation_history:
            role = message.get("role")
            content = message.get("content", "")

            if not content:
                continue

            if role not in ["user", "assistant"]:
                continue

            messages.append({
                "role": role,
                "content": content
            })

        try:
            response_stream = self.client.chat.completions.create(
                model=settings.OPENROUTER_MODEL,
                messages=messages,
                temperature=0.3,
                max_tokens=1200,
                reasoning_effort="low",
                stream=True
            )

            for chunk in response_stream:
                if not chunk.choices:
                    continue

                delta = chunk.choices[0].delta

                if delta.content:
                    yield delta.content

        except Exception as error:
            print(
                f"\nOPENROUTER ERROR: "
                f"{type(error).__name__}: {error}\n"
            )
            raise
