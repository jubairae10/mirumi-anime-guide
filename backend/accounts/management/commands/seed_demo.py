from django.conf import settings
from django.core.management.base import BaseCommand, CommandError
from django.contrib.auth.models import User
from rest_framework.authtoken.models import Token


class Command(BaseCommand):
    help = 'Create/update the local demo account.'

    def handle(self, *args, **options):
        if not settings.DEBUG:
            raise CommandError('seed_demo is disabled when DEBUG is off (it creates a publicly known password).')
        email = 'demo@mirumi.local'
        password = 'MirumiDemo!26'
        user, created = User.objects.get_or_create(username=email, defaults={'email': email, 'first_name': 'Demo'})
        if created or not user.check_password(password):
            user.set_password(password)
            user.email = email
            user.first_name = 'Demo'
            user.save()
        Token.objects.get_or_create(user=user)
        self.stdout.write(self.style.SUCCESS(f'Demo login: {email} / {password}'))
