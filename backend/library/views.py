from django.db.models import Sum
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from .models import AnimeEntry
from .serializers import AnimeEntrySerializer


class AnimeEntryViewSet(viewsets.ModelViewSet):
    serializer_class = AnimeEntrySerializer

    def get_queryset(self):
        qs = AnimeEntry.objects.filter(user=self.request.user)
        status_value = self.request.query_params.get('status')
        if status_value:
            qs = qs.filter(status=status_value)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=False, methods=['post'])
    def upsert(self, request):
        external_id = str(request.data.get('external_id', '')).strip()
        if not external_id:
            return Response({'external_id': ['This field is required.']}, status=status.HTTP_400_BAD_REQUEST)
        instance = AnimeEntry.objects.filter(user=request.user, external_id=external_id).first()
        serializer = self.get_serializer(instance, data=request.data, partial=bool(instance))
        serializer.is_valid(raise_exception=True)
        serializer.save(user=request.user)
        return Response(serializer.data, status=status.HTTP_200_OK if instance else status.HTTP_201_CREATED)

    @action(detail=False, methods=['get'])
    def stats(self, request):
        qs = self.get_queryset()
        counts = {key: qs.filter(status=key).count() for key, _ in AnimeEntry.Status.choices}
        watched = qs.aggregate(total=Sum('progress'))['total'] or 0
        scored = qs.exclude(score__isnull=True)
        average_score = None
        if scored.exists():
            average_score = round(sum(float(x.score) for x in scored) / scored.count(), 1)
        return Response({
            'total_titles': qs.count(),
            'episodes_watched': watched,
            'average_score': average_score,
            'statuses': counts,
            'favorites': qs.filter(favorite=True).count(),
        })
