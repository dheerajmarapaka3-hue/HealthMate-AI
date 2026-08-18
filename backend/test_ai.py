from app.services.ai_service import generate_ai_response


response = generate_ai_response(
    "You are HealthMate AI. Explain what a headache is in simple terms."
)


print(response)