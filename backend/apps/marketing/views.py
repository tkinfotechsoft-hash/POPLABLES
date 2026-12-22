from django.utils import timezone
from rest_framework import generics, permissions, viewsets

from apps.catalog.cloudinary_service import delete_from_cloudinary
from apps.store.cache_utils import invalidate_public_cache
from .models import Banner, Offer
from .serializers import BannerSerializer, OfferSerializer


class PublicBannerListView(generics.ListAPIView):
    serializer_class = BannerSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        return Banner.objects.filter(is_visible=True).order_by("display_order", "-created_at")


class PublicOfferListView(generics.ListAPIView):
    serializer_class = OfferSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        now = timezone.now()
        return (
            Offer.objects.filter(is_active=True, start_date__lte=now, end_date__gte=now)
            .prefetch_related("products__images", "products__variants", "products__category")
            .order_by("-created_at")
        )


class AdminBannerViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = BannerSerializer
    pagination_class = None
    queryset = Banner.objects.all().order_by("display_order", "-created_at")

    def perform_create(self, serializer):
        serializer.save()
        invalidate_public_cache()

    def perform_update(self, serializer):
        serializer.save()
        invalidate_public_cache()

    def perform_destroy(self, instance):
        delete_from_cloudinary(instance.desktop_public_id)
        delete_from_cloudinary(instance.mobile_public_id)
        instance.delete()
        invalidate_public_cache()


class AdminOfferViewSet(viewsets.ModelViewSet):
    permission_classes = [permissions.IsAdminUser]
    serializer_class = OfferSerializer
    pagination_class = None
    queryset = Offer.objects.prefetch_related("products").order_by("-created_at")

    def perform_create(self, serializer):
        serializer.save()
        invalidate_public_cache()

    def perform_update(self, serializer):
        serializer.save()
        invalidate_public_cache()

    def perform_destroy(self, instance):
        instance.delete()
        invalidate_public_cache()
