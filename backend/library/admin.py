from django.contrib import admin
from .models import AnimeEntry

@admin.register(AnimeEntry)
class AnimeEntryAdmin(admin.ModelAdmin):
    list_display = ('user', 'title', 'status', 'progress', 'score', 'updated_at')
    list_filter = ('status', 'favorite')
    search_fields = ('title', 'user__username')
