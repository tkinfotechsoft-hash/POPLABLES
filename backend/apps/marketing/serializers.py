from rest_framework import serializers
from apps.catalog.serializers import ProductListSerializer
from .models import Banner, Offer


class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = (
            "id",
            "heading",
            "subtitle",
            "cta_text",
            "destination_url",
            "desktop_image_url",
            "desktop_public_id",
            "mobile_image_url",
            "mobile_public_id",
            "desktop_video_url",
            "desktop_video_public_id",
            "mobile_video_url",
            "mobile_video_public_id",
            "display_order",
            "is_visible",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate(self, attrs):
        img = attrs.get("desktop_image_url", getattr(self.instance, "desktop_image_url", ""))
        vid = attrs.get("desktop_video_url", getattr(self.instance, "desktop_video_url", ""))
        if not img and not vid:
            raise serializers.ValidationError(
                {"desktop_image_url": "Provide at least a desktop banner image or desktop hero video."}
            )
        return attrs


class OfferSerializer(serializers.ModelSerializer):
    product_details = ProductListSerializer(source="products", many=True, read_only=True)

    class Meta:
        model = Offer
        fields = (
            "id",
            "title",
            "description",
            "badge_text",
            "start_date",
            "end_date",
            "is_active",
            "products",
            "product_details",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at", "product_details")

    def validate(self, attrs):
        start = attrs.get("start_date", getattr(self.instance, "start_date", None))
        end = attrs.get("end_date", getattr(self.instance, "end_date", None))
        if start and end and end <= start:
            raise serializers.ValidationError({"end_date": "End date must be after start date."})
        return attrs
