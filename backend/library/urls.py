from rest_framework.routers import DefaultRouter
from .views import AnimeEntryViewSet

router = DefaultRouter()
router.register('', AnimeEntryViewSet, basename='library')
urlpatterns = router.urls
