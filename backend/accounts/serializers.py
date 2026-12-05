from django.contrib.auth.models import User
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers


class RegisterSerializer(serializers.Serializer):
    email = serializers.EmailField()
    display_name = serializers.CharField(max_length=80, required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, min_length=8)

    def validate_email(self, value):
        normalized = value.strip().lower()
        if User.objects.filter(username__iexact=normalized).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return normalized

    def validate_password(self, value):
        validate_password(value)
        return value

    def create(self, validated_data):
        email = validated_data['email']
        display = validated_data.get('display_name', '').strip()
        parts = display.split(' ', 1) if display else []
        return User.objects.create_user(
            username=email,
            email=email,
            password=validated_data['password'],
            first_name=parts[0] if parts else '',
            last_name=parts[1] if len(parts) > 1 else '',
        )


class UserSerializer(serializers.ModelSerializer):
    display_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = ['id', 'email', 'display_name', 'date_joined']

    def get_display_name(self, obj):
        return obj.get_full_name().strip() or obj.email.split('@')[0]
