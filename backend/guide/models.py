from django.conf import settings
from django.db import models


class ChatThread(models.Model):
    class SpoilerMode(models.TextChoices):
        NONE = 'none', 'No spoilers'
        PROGRESS = 'progress', 'Up to my progress'
        FULL = 'full', 'Full spoilers allowed'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='anime_chat_threads')
    anime_external_id = models.CharField(max_length=32)
    anime_title = models.CharField(max_length=220)
    spoiler_mode = models.CharField(max_length=16, choices=SpoilerMode.choices, default=SpoilerMode.NONE)
    episode_limit = models.PositiveIntegerField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-updated_at']


class ChatMessage(models.Model):
    class Role(models.TextChoices):
        USER = 'user', 'User'
        ASSISTANT = 'assistant', 'Assistant'

    thread = models.ForeignKey(ChatThread, on_delete=models.CASCADE, related_name='messages')
    role = models.CharField(max_length=16, choices=Role.choices)
    content = models.TextField(max_length=12000)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['created_at']
