from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import AdminBannerViewSet, AdminOfferViewSet

router = DefaultRouter()
router.register("banners", AdminBannerViewSet, basename="admin-banners")
router.register("offers", AdminOfferViewSet, basename="admin-offers")

urlpatterns = [
    path("", include(router.urls)),
]
