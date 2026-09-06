"""
Emergency safety detection for HealthMate AI.

This module provides a conservative, deterministic safety layer for
obvious emergency warning signs. It does not diagnose conditions.
"""

import re


EMERGENCY_PATTERNS = [
    (
        r"\b(severe|crushing|heavy|pressure|tightness)\b.{0,40}\b(chest pain|chest pressure|chest tightness)\b",
        "possible severe chest symptoms",
    ),
    (
        r"\b(chest pain|chest pressure|chest tightness)\b.{0,60}\b(breathless|shortness of breath|difficulty breathing|can't breathe|cannot breathe)\b",
        "chest symptoms with breathing difficulty",
    ),
    (
        r"\b(can't breathe|cannot breathe|unable to breathe|difficulty breathing|severe difficulty breathing|struggling to breathe)\b",
        "severe breathing difficulty",
    ),
    (
        r"\b(face drooping|facial droop|one side.*weak|one side.*numb|arm.*weak|leg.*weak|slurred speech|speech.*slurred|can't speak|cannot speak|unable to speak)\b",
        "possible stroke warning signs",
    ),
    (
        r"\b(unconscious|passed out|not responding|unresponsive|loss of consciousness)\b",
        "loss of consciousness or unresponsiveness",
    ),
    (
        r"\b(seizure|convulsion|fitting)\b",
        "seizure or convulsion",
    ),
    (
        r"\b(uncontrolled bleeding|bleeding.*won't stop|bleeding.*doesn't stop|severe bleeding)\b",
        "severe or uncontrolled bleeding",
    ),
    (
        r"\b(severe allergic reaction|anaphylaxis|can't breathe.*allergy|swelling.*throat|throat.*swelling)\b",
        "possible severe allergic reaction",
    ),
    (
        r"\b(sudden severe headache|worst headache of my life|worst headache ever)\b",
        "sudden severe headache",
    ),
    (
        r"\b(severe confusion|sudden confusion|confused.*suddenly)\b",
        "sudden severe confusion",
    ),
]


def detect_emergency(text: str) -> tuple[bool, str | None]:
    """
    Return (True, reason) only when an obvious emergency warning pattern
    is detected. This is a safety trigger, not a medical diagnosis.
    """

    if not text:
        return False, None

    normalized = " ".join(text.lower().split())

    for pattern, reason in EMERGENCY_PATTERNS:
        if re.search(pattern, normalized, flags=re.IGNORECASE):
            return True, reason

    return False, None


def build_emergency_response(reason: str | None) -> str:
    reason_text = reason or "potentially serious symptoms"

    return (
        "?? **Please seek urgent medical attention now.**\n\n"
        f"What you described may indicate {reason_text}. "
        "I can't determine the cause safely through chat alone.\n\n"
        "**If you are in India, call 112 for emergency assistance, "
        "or go to the nearest emergency department.** "
        "If possible, have someone stay with you and do not drive yourself "
        "if you are seriously unwell.\n\n"
        "If you are outside India, contact your local emergency number.\n\n"
        "If you are already receiving emergency medical care, follow the "
        "instructions of the medical professionals treating you."
    )
