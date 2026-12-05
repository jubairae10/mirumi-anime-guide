from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework import status

from .kitsu import KitsuError, collection, detail

MOODS = {
    'hype': {'label': 'Pure hype', 'category': 'action', 'hint': 'Fast, loud, high-energy picks.'},
    'cozy': {'label': 'Cozy night', 'category': 'slice-of-life', 'hint': 'Low-stress comfort viewing.'},
    'mindbend': {'label': 'Mind-bending', 'category': 'psychological', 'hint': 'Twists, tension and ideas to unpack.'},
    'heartbreak': {'label': 'Feel everything', 'category': 'drama', 'hint': 'Emotional stories that linger.'},
    'laugh': {'label': 'Need a laugh', 'category': 'comedy', 'hint': 'Comedies and chaotic energy.'},
    'romance': {'label': 'Romance mood', 'category': 'romance', 'hint': 'Chemistry, yearning and relationships.'},
    'dark': {'label': 'Dark & intense', 'category': 'horror', 'hint': 'Darker worlds and heavier stakes.'},
    'adventure': {'label': 'Go somewhere', 'category': 'adventure', 'hint': 'Big journeys and new worlds.'},
    'sports': {'label': 'Competitive', 'category': 'sports', 'hint': 'Teams, rivals and improvement arcs.'},
}


class SafeExternalAPIView(APIView):
    permission_classes = [AllowAny]

    def handle_exception(self, exc):
        if isinstance(exc, KitsuError):
            return Response({'detail': str(exc)}, status=status.HTTP_502_BAD_GATEWAY)
        return super().handle_exception(exc)


class AnimeListView(SafeExternalAPIView):
    def get(self, request):
        return Response(collection(
            text=request.query_params.get('q', '').strip(),
            category=request.query_params.get('category', '').strip(),
            limit=request.query_params.get('limit', 20),
            offset=request.query_params.get('offset', 0),
            sort=request.query_params.get('sort', '-userCount'),
        ))


class TrendingView(SafeExternalAPIView):
    def get(self, request):
        limit = request.query_params.get('limit', 20)
        return Response(collection(limit=limit, sort='-userCount'))


class TopRatedView(SafeExternalAPIView):
    def get(self, request):
        limit = request.query_params.get('limit', 20)
        return Response(collection(limit=limit, sort='-averageRating'))


class MoodView(SafeExternalAPIView):
    def get(self, request, mood):
        config = MOODS.get(mood)
        if not config:
            return Response({'detail': 'Unknown mood.', 'moods': MOODS}, status=status.HTTP_404_NOT_FOUND)
        data = collection(category=config['category'], limit=request.query_params.get('limit', 20), sort='-averageRating')
        data['mood'] = {'key': mood, **config}
        return Response(data)


class MoodsView(SafeExternalAPIView):
    def get(self, request):
        return Response([{'key': key, **value} for key, value in MOODS.items()])


class AnimeDetailView(SafeExternalAPIView):
    def get(self, request, anime_id):
        return Response(detail(str(anime_id)))
