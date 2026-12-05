from django.contrib.auth.models import User
from rest_framework.test import APITestCase
from rest_framework.authtoken.models import Token
from .models import AnimeEntry


class LibraryApiTests(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user('test@example.com', password='StrongPass!123')
        token = Token.objects.create(user=self.user)
        self.client.credentials(HTTP_AUTHORIZATION=f'Token {token.key}')

    def test_upsert_creates_and_updates_single_entry(self):
        payload = {'external_id':'1','title':'Cowboy Bebop','episode_count':26,'progress':3,'status':'watching'}
        first = self.client.post('/api/library/upsert/', payload, format='json')
        self.assertEqual(first.status_code, 201)
        second = self.client.post('/api/library/upsert/', {**payload,'progress':4}, format='json')
        self.assertEqual(second.status_code, 200)
        self.assertEqual(AnimeEntry.objects.count(), 1)
        self.assertEqual(AnimeEntry.objects.get().progress, 4)

    def test_progress_cannot_exceed_episode_count(self):
        response = self.client.post('/api/library/upsert/', {'external_id':'1','title':'Test','episode_count':12,'progress':13,'status':'watching'}, format='json')
        self.assertEqual(response.status_code, 400)
