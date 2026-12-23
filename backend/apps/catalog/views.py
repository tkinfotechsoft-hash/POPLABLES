import os
from django.core.cache import cache
from django.db import connection
from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.store.cache_utils import invalidate_public_cache
from .cloudinary_service import delete_from_cloudinary, upload_to_cloudinary
from .filters import ProductFilter
from .models import Category, Product
from .serializers import (
    CategorySerializer,
    ProductDetailSerializer,
    ProductListSerializer,
    ProductWriteSerializer,
)


class PublicProductListView(generics.ListAPIView):
    """Publicly accessible published products with search, filtering, and pagination."""

    serializer_class = ProductListSerializer
    permission_classes = [permissions.AllowAny]
    filterset_class = ProductFilter
    search_fields = ["name", "sku", "description", "subcategory", "category__name"]
    ordering_fields = ["created_at", "regular_price", "offer_price", "discount_percentage", "name"]
    ordering = ["-created_at"]

    def get_queryset(self):
        return (
            Product.objects.filter(is_published=True, category__is_active=True)
            .select_related("category")
            .prefetch_related("images", "variants")
        )

    def list(self, request, *args, **kwargs):
        cache_key = f"pub_products:{request.get_full_path()}"
        cached = cache.get(cache_key)
        if cached is not None:
            return Response(cached, headers={"Cache-Control": "public, s-maxage=30, stale-while-revalidate=300"})
        response = super().list(request, *args, **kwargs)
        cache.set(cache_key, response.data, 300)
        response["Cache-Control"] = "public, s-maxage=30, stale-while-revalidate=300"
        return response


class PublicProductDetailView(generics.RetrieveAPIView):
    """Publicly accessible single published product by slug."""

    serializer_class = ProductDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = "slug"

    def get_queryset(self):
        return (
            Product.objects.filter(is_published=True, category__is_active=True)
            .select_related("category")
            .prefetch_related("images", "variants")
        )

    def retrieve(self, request, *args, **kwargs):
        slug = kwargs.get("slug", "")
        cache_key = f"pub_product_detail:{slug}"
        cached = cache.get(cache_key)
        if cached is not None:
            return Response(cached, headers={"Cache-Control": "public, s-maxage=30, stale-while-revalidate=300"})
        response = super().retrieve(request, *args, **kwargs)
        cache.set(cache_key, response.data, 300)
        response["Cache-Control"] = "public, s-maxage=30, stale-while-revalidate=300"
        return response


class PublicCategoryListView(generics.ListAPIView):
    """Publicly accessible active categories."""

    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None
    filterset_fields = ["gender"]

    def get_queryset(self):
        return (
            Category.objects.filter(is_active=True)
            .annotate(
                published_product_count=Count(
                    "products", filter=Q(products__is_published=True)
                )
            )
            .order_by("display_order", "name")
        )

    def list(self, request, *args, **kwargs):
        cache_key = f"pub_categories:{request.get_full_path()}"
        cached = cache.get(cache_key)
        if cached is not None:
            return Response(cached, headers={"Cache-Control": "public, s-maxage=30, stale-while-revalidate=300"})
        response = super().list(request, *args, **kwargs)
        cache.set(cache_key, response.data, 300)
        response["Cache-Control"] = "public, s-maxage=30, stale-while-revalidate=300"
        return response


class AdminProductViewSet(viewsets.ModelViewSet):
    """Admin CRUD for all products (drafts and published)."""

    permission_classes = [permissions.IsAdminUser]
    filterset_class = ProductFilter
    search_fields = ["name", "sku", "description", "subcategory"]
    ordering_fields = ["created_at", "updated_at", "regular_price", "name"]
    ordering = ["-created_at"]

    def get_queryset(self):
        qs = Product.objects.select_related("category").prefetch_related("images", "variants")
        is_pub = self.request.query_params.get("is_published")
        if is_pub in ("true", "True", "1"):
            qs = qs.filter(is_published=True)
        elif is_pub in ("false", "False", "0"):
            qs = qs.filter(is_published=False)
        return qs

    def get_serializer_class(self):
        if self.action in ("create", "update", "partial_update"):
            return ProductWriteSerializer
        if self.action == "retrieve":
            return ProductDetailSerializer
        return ProductListSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()
        invalidate_public_cache()
        return Response(ProductDetailSerializer(product).data, status=status.HTTP_201_CREATED)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        product = serializer.save()
        invalidate_public_cache()
        return Response(ProductDetailSerializer(product).data)

    def perform_destroy(self, instance):
        for img in instance.images.all():
            delete_from_cloudinary(img.public_id)
        instance.delete()
        invalidate_public_cache()


class AdminCategoryViewSet(viewsets.ModelViewSet):
    """Admin CRUD for categories."""

    permission_classes = [permissions.IsAdminUser]
    serializer_class = CategorySerializer
    pagination_class = None

    def get_queryset(self):
        return Category.objects.annotate(
            published_product_count=Count("products", filter=Q(products__is_published=True))
        ).order_by("display_order", "name")

    def perform_create(self, serializer):
        serializer.save()
        invalidate_public_cache()

    def perform_update(self, serializer):
        serializer.save()
        invalidate_public_cache()

    def destroy(self, request, *args, **kwargs):
        instance = self.get_object()
        if instance.products.exists():
            return Response(
                {"detail": "Cannot delete a category that still has products. Reassign or remove products first."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        delete_from_cloudinary(instance.image_public_id)
        instance.delete()
        invalidate_public_cache()
        return Response(status=status.HTTP_204_NO_CONTENT)


class AdminMediaUploadView(APIView):
    """Secure Cloudinary upload endpoint for admin."""

    permission_classes = [permissions.IsAdminUser]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request):
        file_obj = request.FILES.get("file")
        if not file_obj:
            raise ValidationError({"file": "No image file provided."})
        folder = request.data.get("folder", "poplabels/products")
        allowed_folders = {
            "poplabels/products",
            "poplabels/categories",
            "poplabels/banners",
            "poplabels/brand",
        }
        if folder not in allowed_folders:
            folder = "poplabels/products"
        resource_type = request.data.get("resource_type", "image")
        if resource_type not in ("image", "video"):
            resource_type = "image"
        uploaded = upload_to_cloudinary(
            file_obj, folder=folder, request=request, resource_type=resource_type
        )
        return Response(uploaded, status=status.HTTP_201_CREATED)


class AdminMediaDeleteView(APIView):
    """Delete an image asset from Cloudinary."""

    permission_classes = [permissions.IsAdminUser]

    def post(self, request):
        public_id = request.data.get("public_id", "").strip()
        if not public_id:
            raise ValidationError({"public_id": "public_id is required."})
        delete_from_cloudinary(public_id)
        return Response({"detail": "Image deleted."}, status=status.HTTP_200_OK)


class AdminDashboardStatsView(APIView):
    """Aggregated catalog metrics and database storage usage for the admin dashboard."""

    permission_classes = [permissions.IsAdminUser]

    def _get_database_storage(self) -> dict:
        used_bytes = 0
        engine_label = "PostgreSQL" if connection.vendor == "postgresql" else connection.vendor.upper()
        try:
            if connection.vendor == "postgresql":
                with connection.cursor() as cursor:
                    cursor.execute("SELECT pg_database_size(current_database())")
                    row = cursor.fetchone()
                    used_bytes = int(row[0]) if row and row[0] else 0
            elif connection.vendor == "sqlite":
                db_path = connection.settings_dict.get("NAME")
                if db_path and os.path.exists(db_path):
                    used_bytes = os.path.getsize(db_path)
        except Exception:
            used_bytes = 0

        used_mb = round(used_bytes / (1024 * 1024), 2)
        limit_mb = 500
        percent_used = round((used_mb / limit_mb) * 100, 2) if limit_mb else 0
        formatted = f"{used_mb} MB" if used_mb >= 0.01 else f"{round(used_bytes / 1024, 1)} KB"
        return {
            "used_bytes": used_bytes,
            "used_mb": used_mb,
            "formatted": formatted,
            "limit_mb": limit_mb,
            "percent_used": percent_used,
            "engine": f"Supabase {engine_label}" if connection.vendor == "postgresql" else engine_label,
            "measured_at": timezone.now().isoformat(),
        }

    def get(self, request):
        products = Product.objects.all()
        recent = (
            products.select_related("category")
            .prefetch_related("images", "variants")
            .order_by("-created_at")[:6]
        )
        return Response(
            {
                "total_products": products.count(),
                "published_products": products.filter(is_published=True).count(),
                "draft_products": products.filter(is_published=False).count(),
                "mens_products": products.filter(gender="men").count(),
                "total_categories": Category.objects.count(),
                "discounted_products": products.filter(offer_price__isnull=False, discount_percentage__gt=0).count(),
                "database_storage": self._get_database_storage(),
                "recently_added": ProductListSerializer(recent, many=True).data,
            }
        )
