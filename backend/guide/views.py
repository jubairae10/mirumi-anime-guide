from django.conf import settings
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.throttling import UserRateThrottle
from rest_framework.views import APIView

from .models import ChatMessage, ChatThread
from .serializers import ChatThreadSerializer
from .services import build_instructions, call_openai, offline_demo_answer


class GuideThrottle(UserRateThrottle):
    scope = 'guide'


class ChatView(APIView):
    permission_classes = [IsAuthenticated]
    throttle_classes = [GuideThrottle]

    def post(self, request):
        question = str(request.data.get('question', '')).strip()
        anime_id = str(request.data.get('anime_id', '')).strip()
        anime_title = str(request.data.get('anime_title', '')).strip()[:220]
        synopsis = str(request.data.get('synopsis', '')).strip()
        mode = str(request.data.get('spoiler_mode', 'none')).strip()
        episode_limit = request.data.get('episode_limit')
        thread_id = request.data.get('thread_id')
        if not question or not anime_id or not anime_title:
            return Response({'detail': 'anime_id, anime_title and question are required.'}, status=status.HTTP_400_BAD_REQUEST)
        if mode not in dict(ChatThread.SpoilerMode.choices):
            return Response({'detail': 'Invalid spoiler_mode.'}, status=status.HTTP_400_BAD_REQUEST)
        if episode_limit in ('', None):
            episode_limit = None
        else:
            try:
                episode_limit = max(0, int(episode_limit))
            except (TypeError, ValueError):
                return Response({'detail': 'episode_limit must be a non-negative integer.'}, status=status.HTTP_400_BAD_REQUEST)

        thread = None
        if thread_id:
            thread = ChatThread.objects.filter(id=thread_id, user=request.user).first()
            # Never reuse history across a changed spoiler boundary. A previous
            # full-spoiler answer must not leak into a later stricter chat.
            if thread and (thread.spoiler_mode != mode or thread.episode_limit != episode_limit):
                thread = None
        if thread is None:
            thread = ChatThread.objects.create(
                user=request.user,
                anime_external_id=anime_id,
                anime_title=anime_title,
                spoiler_mode=mode,
                episode_limit=episode_limit,
            )
        else:
            thread.anime_external_id = anime_id
            thread.anime_title = anime_title
            thread.spoiler_mode = mode
            thread.episode_limit = episode_limit
            thread.save(update_fields=['anime_external_id', 'anime_title', 'spoiler_mode', 'episode_limit', 'updated_at'])

        history = list(thread.messages.values('role', 'content').order_by('-created_at')[:8])[::-1]
        instructions = build_instructions(
            anime_title=anime_title,
            synopsis=synopsis,
            mode=mode,
            episode_limit=episode_limit,
        )
        ChatMessage.objects.create(thread=thread, role=ChatMessage.Role.USER, content=question)

        provider = 'openai'
        try:
            answer = call_openai(instructions=instructions, history=history, question=question)
        except Exception as exc:
            if settings.DEBUG and not settings.OPENAI_API_KEY:
                provider = 'offline-demo'
                answer = offline_demo_answer(
                    anime_title=anime_title,
                    synopsis=synopsis,
                    mode=mode,
                    episode_limit=episode_limit,
                )
            else:
                return Response({'detail': f'AI provider error: {exc}'}, status=status.HTTP_502_BAD_GATEWAY)

        ChatMessage.objects.create(thread=thread, role=ChatMessage.Role.ASSISTANT, content=answer)
        return Response({'thread_id': thread.id, 'answer': answer, 'provider': provider})


class ThreadsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        threads = ChatThread.objects.filter(user=request.user).prefetch_related('messages')[:20]
        return Response(ChatThreadSerializer(threads, many=True).data)
