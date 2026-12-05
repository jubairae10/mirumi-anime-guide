from django.urls import path
from .views import ChatView, ThreadsView

urlpatterns = [
    path('chat/', ChatView.as_view()),
    path('threads/', ThreadsView.as_view()),
]
