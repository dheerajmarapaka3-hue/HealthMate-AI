from app.services.openrouter_provider import OpenRouterProvider


provider = OpenRouterProvider()


def generate_ai_response_stream(
    conversation_history: list[dict],
    profile_context: dict | None = None
):
    yield from provider.generate_response_stream(
        conversation_history,
        profile_context
    )
