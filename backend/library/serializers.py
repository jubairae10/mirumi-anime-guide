from rest_framework import serializers
from .models import AnimeEntry


class AnimeEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = AnimeEntry
        fields = [
            'id', 'external_id', 'title', 'poster_url', 'cover_url', 'synopsis',
            'episode_count', 'progress', 'status', 'score', 'favorite', 'notes',
            'created_at', 'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def validate(self, attrs):
        episode_count = attrs.get('episode_count', getattr(self.instance, 'episode_count', None))
        progress = attrs.get('progress', getattr(self.instance, 'progress', 0))
        status_value = attrs.get('status', getattr(self.instance, 'status', AnimeEntry.Status.PLANNED))
        if episode_count is not None and progress > episode_count:
            raise serializers.ValidationError({'progress': 'Progress cannot exceed the known episode count.'})
        if status_value == AnimeEntry.Status.COMPLETED and episode_count:
            attrs['progress'] = episode_count
        score = attrs.get('score')
        if score is not None and (score < 0 or score > 10):
            raise serializers.ValidationError({'score': 'Score must be between 0 and 10.'})
        return attrs
