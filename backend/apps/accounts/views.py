from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework_simplejwt.views import TokenRefreshView

from .serializers import AdminLoginSerializer, AdminUserSerializer


class AdminLoginView(APIView):
    permission_classes = [permissions.AllowAny]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "login"

    def post(self, request):
        serializer = AdminLoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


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
