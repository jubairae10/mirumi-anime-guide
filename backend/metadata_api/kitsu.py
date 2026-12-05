from __future__ import annotations

import hashlib
import json
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import Request, urlopen

from django.conf import settings
from django.core.cache import cache


class KitsuError(RuntimeError):
    pass


def _cache_key(path: str, params: dict) -> str:
    payload = json.dumps([path, sorted((str(k), str(v)) for k, v in params.items())], separators=(',', ':'))
    return 'kitsu:' + hashlib.sha256(payload.encode()).hexdigest()


def fetch(path: str, params: dict | None = None, timeout: int = 10) -> dict:
    params = params or {}
    key = _cache_key(path, params)
    cached = cache.get(key)
    if cached is not None:
        return cached

    url = f"{settings.KITSU_BASE_URL}/{path.lstrip('/')}"
    if params:
        url += '?' + urlencode(params)
    request = Request(url, headers={
        'Accept': 'application/vnd.api+json',
        'Content-Type': 'application/vnd.api+json',
        'User-Agent': 'MIRUMI/0.1 educational anime discovery app',
    })
    try:
        with urlopen(request, timeout=timeout) as response:
            data = json.loads(response.read().decode('utf-8'))
    except HTTPError as exc:
        detail = exc.read().decode('utf-8', errors='replace')[:300]
        raise KitsuError(f'Kitsu returned HTTP {exc.code}: {detail}') from exc
    except (URLError, TimeoutError, json.JSONDecodeError) as exc:
        raise KitsuError(f'Unable to reach Kitsu: {exc}') from exc

    cache.set(key, data, 600)
    return data


def _image(image_obj, preferred=('original', 'large', 'medium', 'small', 'tiny')):
    if not image_obj:
        return ''
    for key in preferred:
        value = image_obj.get(key)
        if value:
            return value
    return ''


def transform_anime(resource: dict, included: list | None = None) -> dict:
    attrs = resource.get('attributes') or {}
    titles = attrs.get('titles') or {}
    category_ids = {
        item.get('id')
        for item in ((resource.get('relationships') or {}).get('categories') or {}).get('data', [])
    }
    categories = []
    for item in included or []:
        if item.get('type') == 'categories' and item.get('id') in category_ids:
            category = item.get('attributes') or {}
            categories.append({'id': item.get('id'), 'title': category.get('title', ''), 'slug': category.get('slug', '')})

    return {
        'id': resource.get('id'),
        'slug': attrs.get('slug', ''),
        'title': attrs.get('canonicalTitle') or titles.get('en') or titles.get('en_jp') or titles.get('ja_jp') or 'Untitled',
        'titles': titles,
        'synopsis': attrs.get('synopsis') or attrs.get('description') or '',
        'poster': _image(attrs.get('posterImage')),
        'cover': _image(attrs.get('coverImage')),
        'rating': attrs.get('averageRating'),
        'rating_rank': attrs.get('ratingRank'),
        'popularity_rank': attrs.get('popularityRank'),
        'user_count': attrs.get('userCount'),
        'favorites_count': attrs.get('favoritesCount'),
        'start_date': attrs.get('startDate'),
        'end_date': attrs.get('endDate'),
        'status': attrs.get('status'),
        'age_rating': attrs.get('ageRating'),
        'age_rating_guide': attrs.get('ageRatingGuide'),
        'subtype': attrs.get('subtype'),
        'episode_count': attrs.get('episodeCount'),
        'episode_length': attrs.get('episodeLength'),
        'youtube_video_id': attrs.get('youtubeVideoId'),
        'nsfw': bool(attrs.get('nsfw')),
        'categories': categories,
    }


def _safe_int(value, default: int) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


ALLOWED_SORTS = {'-userCount', 'userCount', '-averageRating', 'averageRating', '-startDate', 'startDate', '-favoritesCount'}


def collection(*, text='', category='', limit=20, offset=0, sort='-userCount') -> dict:
    limit = max(1, min(_safe_int(limit, 20), 20))
    offset = max(0, _safe_int(offset, 0))
    if sort not in ALLOWED_SORTS:
        sort = '-userCount'
    params = {'page[limit]': limit, 'page[offset]': offset, 'include': 'categories'}
    if text:
        params['filter[text]'] = text
    if category:
        params['filter[categories]'] = category
    if sort:
        params['sort'] = sort
    try:
        payload = fetch('anime', params)
    except KitsuError:
        if sort:
            params.pop('sort', None)
            payload = fetch('anime', params)
        else:
            raise
    included = payload.get('included') or []
    return {
        'results': [transform_anime(item, included) for item in payload.get('data', [])],
        'meta': payload.get('meta') or {},
        'links': payload.get('links') or {},
    }


def detail(anime_id: str) -> dict:
    payload = fetch(f'anime/{anime_id}', {'include': 'categories'})
    return transform_anime(payload.get('data') or {}, payload.get('included') or [])
