from django.contrib.auth import authenticate
from rest_framework import serializers
from rest_framework_simplejwt.tokens import RefreshToken

from .models import AdminUser


class AdminUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = AdminUser
        fields = ("id", "username", "email", "full_name", "is_staff", "is_superuser", "created_at")
        read_only_fields = fields


class AdminLoginSerializer(serializers.Serializer):
    username = serializers.CharField(help_text="Username or email")
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        identifier = attrs.get("username", "").strip()
        password = attrs.get("password", "")

        # Allow login with either username or email
        user = authenticate(username=identifier, password=password)
        if user is None and "@" in identifier:
            try:
                user_obj = AdminUser.objects.get(email__iexact=identifier)
                user = authenticate(username=user_obj.username, password=password)
            except AdminUser.DoesNotExist:
                user = None

        if user is None:
            raise serializers.ValidationError("Invalid credentials.")
        if not user.is_active or not user.is_staff:
            raise serializers.ValidationError("Admin access is required.")

        refresh = RefreshToken.for_user(user)
        return {
            "access": str(refresh.access_token),
            "refresh": str(refresh),
            "user": AdminUserSerializer(user).data,
        }
