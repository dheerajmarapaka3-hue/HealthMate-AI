from app.services.openrouter_provider import OpenRouterProvider


provider = OpenRouterProvider()


MEDICAL_REPORT_PROMPT = """
You are HealthMate AI's medical report analysis assistant.

Analyze the medical report text provided by the user.

Your job is to create a clear, conservative, easy-to-understand summary.

Return these sections:

SUMMARY
- Give a short plain-language overview.

KEY FINDINGS
- List important findings, measurements, observations, or reported results.
- Do not invent information that is not present in the report.

POSSIBLE SIGNIFICANCE
- Explain what the reported findings may generally mean.
- Clearly distinguish explanation from diagnosis.
- Do not diagnose the patient.

WHAT TO DISCUSS WITH A DOCTOR
- List useful questions or follow-up topics based only on the report.

IMPORTANT
- Do not claim certainty where the report does not provide it.
- Do not prescribe medication or change medication doses.
- Do not replace a qualified healthcare professional.
- If the report itself indicates an urgent or critical finding, clearly tell the user to seek prompt medical attention.
- Keep the language understandable to a non-medical reader.
"""


def generate_report_summary(report_text: str) -> str:
    if not report_text.strip():
        return (
            "No readable text could be extracted from this PDF. "
            "This may be a scanned/image-only report and may require OCR."
        )

    messages = [
        {
            "role": "system",
            "content": MEDICAL_REPORT_PROMPT,
        },
        {
            "role": "user",
            "content": (
                "MEDICAL REPORT TEXT:\n\n"
                + report_text[:100000]
            ),
        },
    ]

    response = provider.client.chat.completions.create(
        model=provider.model,
        messages=messages,
        temperature=0.2,
        max_tokens=1800,
    )

    content = response.choices[0].message.content

    return (content or "").strip()
