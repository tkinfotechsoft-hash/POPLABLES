from django.urls import path
from .views import (
    AdminLoginView,
    AdminLogoutView,
    AdminProfileView,
    AdminRefreshView,
    SupabaseAdminLoginView,
)

urlpatterns = [
    path("login/", AdminLoginView.as_view(), name="admin-login"),
    path("supabase/", SupabaseAdminLoginView.as_view(), name="admin-supabase-login"),
    path("refresh/", AdminRefreshView.as_view(), name="admin-refresh"),
    path("logout/", AdminLogoutView.as_view(), name="admin-logout"),
    path("me/", AdminProfileView.as_view(), name="admin-profile"),
]
