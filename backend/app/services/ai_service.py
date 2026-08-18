from app.services.gemini_provider import GeminiProvider


provider = GeminiProvider()


def generate_ai_response_stream(

    conversation_history: list[dict]

):

    yield from provider.generate_response_stream(

        conversation_history

    )