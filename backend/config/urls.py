from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path


def health_check(_request):
    return JsonResponse({"status": "ok", "service": "poplabels-api"})


urlpatterns = [
    path("django-admin/", admin.site.urls),
    path("api/health/", health_check, name="health-check"),
    # Public v1 APIs
    path("api/v1/", include("apps.catalog.urls_public")),
    path("api/v1/", include("apps.marketing.urls_public")),
    path("api/v1/", include("apps.store.urls_public")),
    # Admin v1 APIs
    path("api/v1/admin/auth/", include("apps.accounts.urls")),
    path("api/v1/admin/", include("apps.catalog.urls_admin")),
    path("api/v1/admin/", include("apps.marketing.urls_admin")),
    path("api/v1/admin/", include("apps.store.urls_admin")),
]
