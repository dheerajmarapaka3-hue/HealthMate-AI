from app.services.openrouter_provider import OpenRouterProvider


provider = OpenRouterProvider()


def generate_ai_response_stream(
    conversation_history: list[dict]
):
    yield from provider.generate_response_stream(
        conversation_history
    )
