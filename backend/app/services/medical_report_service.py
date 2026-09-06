from io import BytesIO

from pypdf import PdfReader

MAX_REPORT_TEXT = 100000


def extract_pdf_text(file_bytes: bytes) -> str:
    reader = PdfReader(BytesIO(file_bytes))
    pages = []

    for page in reader.pages:
        try:
            text = page.extract_text() or ""
        except Exception:
            text = ""

        if text:
            pages.append(text)

    extracted = "\n\n".join(pages).strip()

    if len(extracted) > MAX_REPORT_TEXT:
        extracted = extracted[:MAX_REPORT_TEXT]

    return extracted
