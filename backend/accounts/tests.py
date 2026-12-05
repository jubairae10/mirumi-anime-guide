from django.test import TestCase
from rest_framework.test import APIClient


class AuthTests(TestCase):
    def test_register_login_and_me(self):
        client = APIClient()
        response = client.post('/api/auth/register/', {'email':'new@example.com','display_name':'New User','password':'UniquePass!2026'}, format='json')
        self.assertEqual(response.status_code, 201)
        token = response.data['token']
        client.credentials(HTTP_AUTHORIZATION=f'Token {token}')
        me = client.get('/api/auth/me/')
        self.assertEqual(me.status_code, 200)
        self.assertEqual(me.data['email'], 'new@example.com')
