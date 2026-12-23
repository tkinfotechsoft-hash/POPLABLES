from datetime import datetime
from decimal import Decimal
import secrets

from django.core.cache import cache
from django.db import transaction
from django.db.models import Count, Q
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.exceptions import ValidationError
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.models import Category, Product
from apps.catalog.serializers import CategorySerializer, ProductListSerializer
from apps.marketing.models import Banner, Offer
from apps.marketing.serializers import BannerSerializer, OfferSerializer
from .cache_utils import invalidate_public_cache
from .models import StoreSettings, WhatsAppEnquiry, WhatsAppEnquiryItem
from .serializers import (
    AdminEnquiryCreateSerializer,
    AdminEnquiryStatusSerializer,
    CartValidateSerializer,
    CheckoutPrepareSerializer,
    StoreSettingsSerializer,
    WhatsAppEnquirySerializer,
)


def _resolve_authoritative_items(raw_items):
    product_ids = [item["product_id"] for item in raw_items]
    products = {
        p.id: p
        for p in Product.objects.filter(
            id__in=product_ids, is_published=True, category__is_active=True
        ).prefetch_related("images")
    }

    resolved = []
    subtotal = Decimal("0.00")

    for entry in raw_items:
        pid = entry["product_id"]
        product = products.get(pid)
        if not product:
            raise ValidationError(
                {"items": f"One or more products are no longer available ({pid})."}
            )
        if not product.in_stock:
            raise ValidationError(
                {"items": f'"{product.name}" is currently out of stock. Please remove it from your cart.'}
            )

        unit_price = product.effective_price
        quantity = entry["quantity"]
        line_total = unit_price * quantity
        subtotal += line_total

        imgs = list(product.images.all())
        primary = next((img for img in imgs if img.is_primary), imgs[0] if imgs else None)

        resolved.append(
            {
                "product_id": str(product.id),
                "product_name": product.name,
                "sku": product.sku,
                "slug": product.slug,
                "image_url": primary.image_url if primary else "",
                "size": entry["size"],
                "colour": entry["colour"],
                "quantity": quantity,
                "regular_price": str(product.regular_price),
                "offer_price": str(product.offer_price) if product.offer_price is not None else None,
                "unit_price": str(unit_price),
                "line_total": str(line_total),
                "in_stock": product.in_stock,
            }
        )

    return resolved, subtotal


class PublicStoreSettingsView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        cached = cache.get("public_settings")
        if cached is not None:
            return Response(cached, headers={"Cache-Control": "public, s-maxage=30, stale-while-revalidate=300"})
        settings_obj = StoreSettings.get_solo()
        data = StoreSettingsSerializer(settings_obj).data
        cache.set("public_settings", data, 300)
        return Response(data, headers={"Cache-Control": "public, s-maxage=30, stale-while-revalidate=300"})


class PublicHomeAggregateView(APIView):
    """Single-round-trip homepage payload cached in memory for fast Supabase storefronts."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        cached = cache.get("public_home_v1")
        if cached is not None:
            return Response(cached, headers={"Cache-Control": "public, s-maxage=30, stale-while-revalidate=300"})

        settings_data = StoreSettingsSerializer(StoreSettings.get_solo()).data
        banners_data = BannerSerializer(
            Banner.objects.filter(is_visible=True).order_by("display_order", "-created_at"),
            many=True,
        ).data
        categories_data = CategorySerializer(
            Category.objects.filter(is_active=True)
            .annotate(published_product_count=Count("products", filter=Q(products__is_published=True)))
            .order_by("display_order", "name"),
            many=True,
        ).data

        now = timezone.now()
        offers_data = OfferSerializer(
            Offer.objects.filter(is_active=True, start_date__lte=now, end_date__gte=now)
            .prefetch_related("products__images", "products__variants", "products__category")
            .order_by("-created_at"),
            many=True,
        ).data

        all_products = list(
            Product.objects.filter(is_published=True, category__is_active=True)
            .select_related("category")
            .prefetch_related("images", "variants")
            .order_by("-created_at")
        )

        payload = {
            "settings": settings_data,
            "banners": banners_data,
            "categories": categories_data,
            "offers": offers_data,
            "new_arrivals": ProductListSerializer([p for p in all_products if p.is_new_arrival][:8], many=True).data,
            "trending": ProductListSerializer([p for p in all_products if p.is_trending][:4], many=True).data,
            "bestsellers": ProductListSerializer([p for p in all_products if p.is_bestseller][:4], many=True).data,
            "featured": ProductListSerializer([p for p in all_products if p.is_featured][:4], many=True).data,
            "on_offer": ProductListSerializer(
                [p for p in all_products if p.offer_price is not None and p.discount_percentage > 0][:4],
                many=True,
            ).data,
        }
        cache.set("public_home_v1", payload, 300)
        return Response(payload, headers={"Cache-Control": "public, s-maxage=30, stale-while-revalidate=300"})


class PublicCartValidateView(APIView):
    """Validates cart items against current backend pricing and stock status."""

    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = CartValidateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        items_input = serializer.validated_data["items"]

        product_ids = [item["product_id"] for item in items_input]
        products = {
            p.id: p
            for p in Product.objects.filter(
                id__in=product_ids, is_published=True, category__is_active=True
            ).prefetch_related("images")
        }

        validated = []
        subtotal = Decimal("0.00")

        for entry in items_input:
            p = products.get(entry["product_id"])
            if not p:
                validated.append(
                    {
                        "product_id": str(entry["product_id"]),
                        "exists": False,
                        "in_stock": False,
                    }
                )
                continue

            imgs = list(p.images.all())
            primary = next((img for img in imgs if img.is_primary), imgs[0] if imgs else None)
            unit_price = p.effective_price
            line_total = unit_price * entry["quantity"]
            if p.in_stock:
                subtotal += line_total

            validated.append(
                {
                    "product_id": str(p.id),
                    "exists": True,
                    "name": p.name,
                    "sku": p.sku,
                    "slug": p.slug,
                    "image_url": primary.image_url if primary else "",
                    "regular_price": str(p.regular_price),
                    "offer_price": str(p.offer_price) if p.offer_price is not None else None,
                    "effective_price": str(unit_price),
                    "discount_percentage": p.discount_percentage,
                    "in_stock": p.in_stock,
                    "size": entry["size"],
                    "colour": entry["colour"],
                    "quantity": entry["quantity"],
                    "line_total": str(line_total),
                }
            )

        settings_obj = StoreSettings.get_solo()
        return Response(
            {
                "currency": settings_obj.currency,
                "items": validated,
                "subtotal": str(subtotal),
                "total": str(subtotal),
            }
        )


class PublicCheckoutPrepareView(APIView):
    """Validates checkout form, computes authoritative backend totals, and logs a pending WhatsApp enquiry."""

    permission_classes = [permissions.AllowAny]

    @transaction.atomic
    def post(self, request):
        serializer = CheckoutPrepareSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        resolved_items, subtotal = _resolve_authoritative_items(data["items"])
        settings_obj = StoreSettings.get_solo()

        date_part = datetime.utcnow().strftime("%Y%m%d")
        rand_part = secrets.token_hex(2).upper()
        order_reference = f"PL-{date_part}-{rand_part}"

        enquiry = WhatsAppEnquiry.objects.create(
            order_reference=order_reference,
            full_name=data["full_name"],
            mobile_number=data["mobile_number"],
            alternate_phone=data.get("alternate_phone", ""),
            address=data["address"].strip(),
            city=data["city"].strip(),
            state=data["state"].strip(),
            pin_code=data["pin_code"],
            delivery_instructions=data.get("delivery_instructions", "").strip(),
            subtotal=subtotal,
            total=subtotal,
            currency=settings_obj.currency,
            status=WhatsAppEnquiry.STATUS_PENDING_WHATSAPP,
        )

        WhatsAppEnquiryItem.objects.bulk_create(
            [
                WhatsAppEnquiryItem(
                    enquiry=enquiry,
                    product_id=item["product_id"],
                    product_name=item["product_name"],
                    sku=item["sku"],
                    slug=item["slug"],
                    size=item["size"],
                    colour=item["colour"],
                    quantity=item["quantity"],
                    unit_price=Decimal(item["unit_price"]),
                    line_total=Decimal(item["line_total"]),
                )
                for item in resolved_items
            ]
        )

        return Response(
            {
                "order_reference": order_reference,
                "status": enquiry.status,
                "brand_name": settings_obj.brand_name,
                "whatsapp_number": settings_obj.whatsapp_number,
                "currency": settings_obj.currency,
                "subtotal": str(subtotal),
                "total": str(subtotal),
                "items": resolved_items,
            },
            status=status.HTTP_201_CREATED,
        )


class AdminStoreSettingsView(APIView):
    permission_classes = [permissions.IsAdminUser]

    def get(self, request):
        settings_obj = StoreSettings.get_solo()
        return Response(StoreSettingsSerializer(settings_obj).data)

    def put(self, request):
        settings_obj = StoreSettings.get_solo()
        serializer = StoreSettingsSerializer(settings_obj, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        invalidate_public_cache()
        return Response(serializer.data)


class AdminEnquiryListView(generics.ListCreateAPIView):
    """Admin view to list WhatsApp enquiries and create manual orders."""

    permission_classes = [permissions.IsAdminUser]
    queryset = WhatsAppEnquiry.objects.prefetch_related("items").order_by("-created_at")

    def get_serializer_class(self):
        if self.request.method == "POST":
            return AdminEnquiryCreateSerializer
        return WhatsAppEnquirySerializer

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        serializer = AdminEnquiryCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        resolved_items, subtotal = _resolve_authoritative_items(data["items"])
        settings_obj = StoreSettings.get_solo()

        date_part = datetime.utcnow().strftime("%Y%m%d")
        rand_part = secrets.token_hex(2).upper()
        order_reference = f"PL-{date_part}-{rand_part}"

        enquiry = WhatsAppEnquiry.objects.create(
            order_reference=order_reference,
            full_name=data["full_name"],
            mobile_number=data["mobile_number"],
            alternate_phone=data.get("alternate_phone", ""),
            address=data["address"].strip(),
            city=data["city"].strip(),
            state=data["state"].strip(),
            pin_code=data["pin_code"],
            delivery_instructions=data.get("delivery_instructions", "").strip(),
            subtotal=subtotal,
            total=subtotal,
            currency=settings_obj.currency,
            status=data.get("status", WhatsAppEnquiry.STATUS_CONFIRMED),
        )

        WhatsAppEnquiryItem.objects.bulk_create(
            [
                WhatsAppEnquiryItem(
                    enquiry=enquiry,
                    product_id=item["product_id"],
                    product_name=item["product_name"],
                    sku=item["sku"],
                    slug=item["slug"],
                    size=item["size"],
                    colour=item["colour"],
                    quantity=item["quantity"],
                    unit_price=Decimal(item["unit_price"]),
                    line_total=Decimal(item["line_total"]),
                )
                for item in resolved_items
            ]
        )

        return Response(
            WhatsAppEnquirySerializer(enquiry).data,
            status=status.HTTP_201_CREATED,
        )


class AdminEnquiryDetailView(APIView):
    """Update enquiry status across the order process, auto-deleting if marked as fake."""

    permission_classes = [permissions.IsAdminUser]

    def patch(self, request, pk):
        try:
            enquiry = WhatsAppEnquiry.objects.prefetch_related("items").get(pk=pk)
        except WhatsAppEnquiry.DoesNotExist:
            return Response({"detail": "Enquiry not found."}, status=status.HTTP_404_NOT_FOUND)

        serializer = AdminEnquiryStatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        new_status = serializer.validated_data["status"]

        if new_status == WhatsAppEnquiry.STATUS_FAKE:
            enquiry.delete()
            return Response(
                {"deleted": True, "detail": "Fake enquiry deleted automatically."},
                status=status.HTTP_200_OK,
            )

        enquiry.status = new_status
        enquiry.save(update_fields=["status"])
        return Response(WhatsAppEnquirySerializer(enquiry).data, status=status.HTTP_200_OK)

    def delete(self, request, pk):
        try:
            enquiry = WhatsAppEnquiry.objects.get(pk=pk)
        except WhatsAppEnquiry.DoesNotExist:
            return Response({"detail": "Enquiry not found."}, status=status.HTTP_404_NOT_FOUND)
        enquiry.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)
