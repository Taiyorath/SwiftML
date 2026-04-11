"""
AI layer — uses google.genai (current SDK, replacing deprecated google.generativeai).
"""
import json
import os
from typing import Any, Dict


class AILayerUnavailable(Exception):
    pass


def _get_client():
    try:
        from google import genai
    except ImportError as exc:
        raise AILayerUnavailable("google-genai package not installed") from exc
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "your_gemini_api_key_here":
        raise AILayerUnavailable(
            "GEMINI_API_KEY is not set. Edit backend/.env and add your key "
            "from https://aistudio.google.com/app/apikey"
        )
    return genai.Client(api_key=api_key)


def _model_name() -> str:
    return os.getenv("GEMINI_MODEL", "gemini-2.0-flash")


def _extract_json(text: str) -> Dict[str, Any]:
    payload = text.strip()
    if payload.startswith("```"):
        lines = payload.splitlines()
        inner = lines[1:] if lines[0].startswith("```") else lines
        if inner and inner[-1].strip() == "```":
            inner = inner[:-1]
        payload = "\n".join(inner).strip()
    try:
        return json.loads(payload)
    except Exception:
        return {"raw": text, "error": "Could not parse JSON from model output"}


def _ask(prompt: str, max_tokens: int = 1000) -> str:
    from google.genai import types
    client = _get_client()
    response = client.models.generate_content(
        model=_model_name(),
        contents=prompt,
        config=types.GenerateContentConfig(
            temperature=0.2,
            max_output_tokens=max_tokens,
        ),
    )
    return (response.text or "").strip()


def _ask_json(prompt: str, max_tokens: int = 1000) -> Dict[str, Any]:
    return _extract_json(_ask(prompt, max_tokens))


def generate_api_docs(inspection: dict) -> Dict[str, Any]:
    prompt = f"""You are a technical writer for an ML API platform.

Model type: {inspection.get('model_type')}
Task type: {inspection.get('task_type')}
Input features: {inspection.get('feature_names') or inspection.get('input_count')}
Output: {inspection.get('output_type')}
Classes (if classification): {inspection.get('classes')}

Return strict JSON only (no markdown fences):
{{
  "title": "Short API title",
  "description": "2-sentence plain English description for developers",
  "input_description": "One sentence about inputs",
  "output_description": "One sentence about the response",
  "example_use_case": "One realistic use case",
  "warnings": "Known limitations or caveats"
}}"""
    return _ask_json(prompt, max_tokens=900)


def generate_input_schema(inspection: dict) -> Dict[str, Any]:
    feature_names = inspection.get("feature_names") or [
        f"feature_{i}" for i in range(inspection.get("input_count", 4))
    ]
    model_type = inspection.get("model_type", "")
    task_type = inspection.get("task_type", "regression")
    prompt = f"""A {model_type} sklearn model for {task_type} has features: {feature_names}

Return strict JSON only (no markdown). For each feature:
{{
  "feature_name": {{
    "example": <realistic numeric value>,
    "description": "<what this feature likely represents>",
    "typical_range": "<e.g. 0-100>"
  }}
}}"""
    return _ask_json(prompt, max_tokens=700)


def generate_model_card(inspection: dict, api_docs: dict) -> str:
    prompt = f"""Write a concise ML model card in markdown, under 300 words.
Sections: ## Overview, ## Inputs, ## Outputs, ## Example Use Case, ## Limitations.

Model: {inspection.get('model_type')}
Task: {inspection.get('task_type')}
Features: {inspection.get('feature_names') or inspection.get('input_count')} inputs
Output: {inspection.get('output_type')}
API description: {api_docs.get('description', '')}"""
    return _ask(prompt, max_tokens=700)
