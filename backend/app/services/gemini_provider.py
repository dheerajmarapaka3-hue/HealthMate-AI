from google import genai
from google.genai import types

from app.core.config import settings
from app.core.prompts import HEALTHMATE_SYSTEM_PROMPT


class GeminiProvider:

    def __init__(self):

        self.client = genai.Client(
            api_key=settings.GEMINI_API_KEY
        )


    def generate_response_stream(

        self,

        conversation_history: list[dict]

    ):

        gemini_messages = []


        for message in conversation_history:

            role = message.get("role")

            content = message.get("content", "")


            if not content:

                continue


            if role == "assistant":

                role = "model"


            if role not in ["user", "model"]:

                continue


            gemini_messages.append(

                {

                    "role": role,

                    "parts": [

                        {

                            "text": content

                        }

                    ]

                }

            )


        try:

            response_stream = (

                self.client.models.generate_content_stream(

                    model=settings.GEMINI_MODEL,

                    contents=gemini_messages,

                    config=types.GenerateContentConfig(

                        system_instruction=(

                            HEALTHMATE_SYSTEM_PROMPT

                        ),

                        temperature=0.3,

                        max_output_tokens=800

                    )

                )

            )


            for chunk in response_stream:

                if chunk.text:

                    yield chunk.text


        except Exception as error:

            print(

                f"\nGEMINI ERROR: {type(error).__name__}: {error}\n"

            )

            raise