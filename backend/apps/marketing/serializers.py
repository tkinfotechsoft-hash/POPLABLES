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
            "carousel_images",
            "carousel_mode",
            "display_order",
            "is_visible",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at")

    def validate_carousel_images(self, value):
        if value is None:
            return []
        if not isinstance(value, list):
            raise serializers.ValidationError("Carousel images must be a list.")
        if len(value) > 5:
            raise serializers.ValidationError("Maximum 5 carousel images allowed.")
        return value

    def validate(self, attrs):
        img = attrs.get("desktop_image_url", getattr(self.instance, "desktop_image_url", ""))
        vid = attrs.get("desktop_video_url", getattr(self.instance, "desktop_video_url", ""))
        carousel = attrs.get("carousel_images", getattr(self.instance, "carousel_images", []))
        if not img and not vid and not (carousel and len(carousel) > 0):
            raise serializers.ValidationError(
                {"desktop_image_url": "Provide a desktop image, hero video, or at least one carousel image."}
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
