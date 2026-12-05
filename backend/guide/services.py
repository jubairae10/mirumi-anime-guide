from __future__ import annotations

import requests
from django.conf import settings


def spoiler_instruction(mode: str, episode_limit: int | None) -> str:
    if mode == 'full':
        return 'The user explicitly allows full-series spoilers. Clearly mark major spoiler-heavy sections.'
    if mode == 'progress':
        limit = max(0, int(episode_limit or 0))
        return (
            f'The user has watched through episode {limit}. Do not reveal plot events, identities, outcomes, '
            f'relationship changes, deaths, reveals, or foreshadowing payoffs after episode {limit}. '
            'If the question cannot be answered safely, say that answering would spoil later material.'
        )
    return (
        'Use strict no-spoiler mode. Discuss only premise-level information and facts that do not reveal meaningful '
        'plot developments. If the question itself requires a spoiler, warn the user and decline the spoiler detail.'
    )


def build_instructions(*, anime_title: str, synopsis: str, mode: str, episode_limit: int | None) -> str:
    safe_synopsis = (synopsis or '').strip()[:3500]
    return f'''You are MIRUMI Guide, a careful anime companion. You answer questions about the selected anime, help explain confusing scenes, themes, character motivations, terminology, chronology and world-building. You are not a streaming service and you do not provide pirated links.

Selected anime: {anime_title}
Reference synopsis supplied by the metadata service: {safe_synopsis or 'No synopsis was provided.'}

Spoiler contract: {spoiler_instruction(mode, episode_limit)}

Accuracy rules:
- Distinguish what is stated in the anime from interpretation.
- If you are uncertain about a specific episode-level fact, say so instead of inventing it.
- Keep answers focused and readable.
- Never bypass the spoiler contract even if previous chat messages contain later spoilers.
'''.strip()


def _extract_text(payload: dict) -> str:
    chunks = []
    for item in payload.get('output', []):
        if item.get('type') != 'message':
            continue
        for content in item.get('content', []):
            if content.get('type') == 'output_text' and content.get('text'):
                chunks.append(content['text'])
    return '\n'.join(chunks).strip()


def call_openai(*, instructions: str, history: list[dict], question: str) -> str:
    if not settings.OPENAI_API_KEY:
        raise RuntimeError('OPENAI_API_KEY is not configured.')
    messages = []
    for item in history[-8:]:
        role = item.get('role')
        content = str(item.get('content', '')).strip()
        if role in {'user', 'assistant'} and content:
            messages.append({'role': role, 'content': content})
    messages.append({'role': 'user', 'content': question})
    response = requests.post(
        'https://api.openai.com/v1/responses',
        headers={
            'Authorization': f'Bearer {settings.OPENAI_API_KEY}',
            'Content-Type': 'application/json',
        },
        json={
            'model': settings.OPENAI_MODEL,
            'instructions': instructions,
            'input': messages,
        },
        timeout=45,
    )
    response.raise_for_status()
    text = _extract_text(response.json())
    if not text:
        raise RuntimeError('The AI provider returned no text output.')
    return text


def offline_demo_answer(*, anime_title: str, synopsis: str, mode: str, episode_limit: int | None) -> str:
    boundary = {
        'none': 'Strict no-spoiler mode is active.',
        'progress': f'I will not discuss anything beyond episode {episode_limit or 0}.',
        'full': 'Full spoilers are allowed.',
    }.get(mode, 'Strict no-spoiler mode is active.')
    summary = (synopsis or '').strip()
    if len(summary) > 520:
        summary = summary[:517].rstrip() + '...'
    return (
        f'AI provider is not configured, so this is MIRUMI\'s offline demo response for **{anime_title}**. '
        f'{boundary}\n\n'
        + (f'Metadata context: {summary}\n\n' if summary else '')
        + 'Add `OPENAI_API_KEY` to `.env` to enable real scene, lore, chronology and character-motivation Q&A. '
          'The spoiler boundary you choose here will still be enforced in the model instructions.'
    )
