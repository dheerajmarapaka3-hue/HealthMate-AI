from openai import OpenAI

from app.core.config import settings
from app.core.prompts import HEALTHMATE_SYSTEM_PROMPT


class OpenRouterProvider:

    def __init__(self):
        self.client = OpenAI(
            api_key=settings.OPENROUTER_API_KEY,
            base_url="https://openrouter.ai/api/v1"
        )
        self.model = settings.OPENROUTER_MODEL

    def generate_response_stream(
        self,
        conversation_history: list[dict],
        profile_context: dict | None = None
    ):
        system_content = HEALTHMATE_SYSTEM_PROMPT

        if profile_context:
            profile_lines = []

            for field, value in profile_context.items():
                if value is not None and value != "":
                    profile_lines.append(
                        f"- {field.replace('_', ' ').title()}: {value}"
                    )

            if profile_lines:
                system_content += (
                    "\n\nUSER HEALTH PROFILE:\n"
                    "Use this information to personalize responses "
                    "when relevant. Do not mention or expose the profile "
                    "unless it is relevant to the user's request. "
                    "Do not assume missing information.\n"
                    + "\n".join(profile_lines)
                )

        messages = [
            {
                "role": "system",
                "content": system_content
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


