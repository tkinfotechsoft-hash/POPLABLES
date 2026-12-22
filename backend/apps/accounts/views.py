import os
import json
import urllib.request
import urllib.error

from django.contrib.auth import get_user_model
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

from .serializers import AdminLoginSerializer, AdminUserSerializer

AdminUser = get_user_model()


class AdminLoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"

    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class SupabaseAdminLoginView(APIView):
    """Verify a Supabase Auth email/password access_token and issue admin JWTs."""

    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"

    def post(self, request):
        sb_access_token = (request.data.get("access_token") or "").strip()
        if not sb_access_token:
            return Response(
                {"detail": "Supabase access_token is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        supabase_url = os.getenv(
            "SUPABASE_URL", "https://uzryvzcgzghrhkhgqkvz.supabase.co"
        ).rstrip("/")
        supabase_apikey = os.getenv("SUPABASE_ANON_KEY", "").strip()
        if not supabase_apikey:
            return Response(
                {"detail": "SUPABASE_ANON_KEY is not configured on the backend."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR,
            )

        req = urllib.request.Request(
            f"{supabase_url}/auth/v1/user",
            headers={
                "Authorization": f"Bearer {sb_access_token}",
                "apikey": supabase_apikey,
            },
            method="GET",
        )
        try:
            with urllib.request.urlopen(req, timeout=10) as resp:
                sb_user = json.loads(resp.read().decode("utf-8"))
        except urllib.error.HTTPError:
            return Response(
                {"detail": "Invalid or expired Supabase session."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        except Exception:
            return Response(
                {"detail": "Unable to verify session with Supabase Auth."},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        email = (sb_user.get("email") or "").strip()
        if not email:
            return Response(
                {"detail": "Supabase user has no verified email."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        try:
            admin_user = AdminUser.objects.get(email__iexact=email)
        except AdminUser.DoesNotExist:
            return Response(
                {"detail": f"No admin account found for {email}."},
                status=status.HTTP_403_FORBIDDEN,
            )

        if not admin_user.is_active or not admin_user.is_staff:
            return Response(
                {"detail": "Admin access is required."},
                status=status.HTTP_403_FORBIDDEN,
            )

        refresh = RefreshToken.for_user(admin_user)
        return Response(
            {
                "access": str(refresh.access_token),
                "refresh": str(refresh),
                "user": AdminUserSerializer(admin_user).data,
            },
            status=status.HTTP_200_OK,
        )


class AdminRefreshView(TokenRefreshView):
    permission_classes = [permissions.AllowAny]


class AdminLogoutView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        refresh_token = request.data.get("refresh")
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except Exception:
                pass
        return Response({"detail": "Logged out successfully."}, status=status.HTTP_200_OK)


class AdminProfileView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        return Response(AdminUserSerializer(request.user).data)
