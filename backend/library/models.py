from django.conf import settings
from django.db import models


class AnimeEntry(models.Model):
    class Status(models.TextChoices):
        PLANNED = 'planned', 'Plan to watch'
        WATCHING = 'watching', 'Watching'
        COMPLETED = 'completed', 'Completed'
        PAUSED = 'paused', 'Paused'
        DROPPED = 'dropped', 'Dropped'

    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='anime_entries')
    external_id = models.CharField(max_length=32)
    title = models.CharField(max_length=220)
    poster_url = models.URLField(max_length=800, blank=True)
    cover_url = models.URLField(max_length=800, blank=True)
    synopsis = models.TextField(blank=True)
    episode_count = models.PositiveIntegerField(null=True, blank=True)
    progress = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=16, choices=Status.choices, default=Status.PLANNED)
    score = models.DecimalField(max_digits=3, decimal_places=1, null=True, blank=True)
    favorite = models.BooleanField(default=False)
    notes = models.TextField(blank=True, max_length=4000)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [models.UniqueConstraint(fields=['user', 'external_id'], name='unique_user_anime')]
        ordering = ['-updated_at']

    def __str__(self):
        return f'{self.user_id}: {self.title}'
