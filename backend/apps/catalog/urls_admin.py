from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import (
    AdminCategoryViewSet,
    AdminDashboardStatsView,
    AdminMediaDeleteView,
    AdminMediaUploadView,
    AdminProductViewSet,
)

router = DefaultRouter()
router.register("products", AdminProductViewSet, basename="admin-products")
router.register("categories", AdminCategoryViewSet, basename="admin-categories")

urlpatterns = [
    path("dashboard/", AdminDashboardStatsView.as_view(), name="admin-dashboard"),
    path("media/upload/", AdminMediaUploadView.as_view(), name="admin-media-upload"),
    path("media/delete/", AdminMediaDeleteView.as_view(), name="admin-media-delete"),
    path("", include(router.urls)),
]
