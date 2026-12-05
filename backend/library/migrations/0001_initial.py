from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):
    initial = True
    dependencies = [migrations.swappable_dependency(settings.AUTH_USER_MODEL)]

    operations = [
        migrations.CreateModel(
            name='AnimeEntry',
            fields=[
                ('id', models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name='ID')),
                ('external_id', models.CharField(max_length=32)),
                ('title', models.CharField(max_length=220)),
                ('poster_url', models.URLField(blank=True, max_length=800)),
                ('cover_url', models.URLField(blank=True, max_length=800)),
                ('synopsis', models.TextField(blank=True)),
                ('episode_count', models.PositiveIntegerField(blank=True, null=True)),
                ('progress', models.PositiveIntegerField(default=0)),
                ('status', models.CharField(choices=[('planned','Plan to watch'),('watching','Watching'),('completed','Completed'),('paused','Paused'),('dropped','Dropped')], default='planned', max_length=16)),
                ('score', models.DecimalField(blank=True, decimal_places=1, max_digits=3, null=True)),
                ('favorite', models.BooleanField(default=False)),
                ('notes', models.TextField(blank=True, max_length=4000)),
                ('created_at', models.DateTimeField(auto_now_add=True)),
                ('updated_at', models.DateTimeField(auto_now=True)),
                ('user', models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name='anime_entries', to=settings.AUTH_USER_MODEL)),
            ],
            options={'ordering': ['-updated_at']},
        ),
        migrations.AddConstraint(
            model_name='animeentry',
            constraint=models.UniqueConstraint(fields=('user','external_id'), name='unique_user_anime'),
        ),
    ]
