from django.urls import path
from .views import AnimeDetailView, AnimeListView, MoodView, MoodsView, TopRatedView, TrendingView

urlpatterns = [
    path('', AnimeListView.as_view()),
    path('trending/', TrendingView.as_view()),
    path('top-rated/', TopRatedView.as_view()),
    path('moods/', MoodsView.as_view()),
    path('mood/<str:mood>/', MoodView.as_view()),
    path('<str:anime_id>/', AnimeDetailView.as_view()),
]
