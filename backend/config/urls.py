from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('django-admin/', admin.site.urls),
    path('api/auth/', include('accounts.urls')),
    path('api/library/', include('library.urls')),
    path('api/anime/', include('metadata_api.urls')),
    path('api/guide/', include('guide.urls')),
]
