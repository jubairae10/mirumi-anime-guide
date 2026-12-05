from rest_framework import serializers
from .models import ChatMessage, ChatThread


class ChatMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ChatMessage
        fields = ['id', 'role', 'content', 'created_at']


class ChatThreadSerializer(serializers.ModelSerializer):
    messages = ChatMessageSerializer(many=True, read_only=True)

    class Meta:
        model = ChatThread
        fields = ['id', 'anime_external_id', 'anime_title', 'spoiler_mode', 'episode_limit', 'created_at', 'updated_at', 'messages']
