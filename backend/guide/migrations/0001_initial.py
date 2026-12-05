from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True
    dependencies = [migrations.swappable_dependency(settings.AUTH_USER_MODEL)]

    operations = [
        migrations.CreateModel(
            name='ChatThread',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('anime_external_id', models.CharField(max_length=32)),
                ('anime_title', models.CharField(max_length=220)),
                ('spoiler_mode', models.CharField(choices=[('none','No spoilers'),('progress','Up to my progress'),('full','Full spoilers allowed')], default='none', max_length=16)),
                ('episode_limit', models.PositiveIntegerField(blank=True, null=True)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='anime_chat_threads', to=settings.AUTH_USER_MODEL)),
            ],
            options={'ordering':['-updated_at']},
        ),
        migrations.CreateModel(
            name='ChatMessage',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('role', models.CharField(choices=[('user','User'),('assistant','Assistant')], max_length=16)),
                ('content', models.TextField(max_length=12000)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('thread', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='messages', to='guide.chatthread')),
            ],
            options={'ordering':['created_at']},
        ),
    ]
