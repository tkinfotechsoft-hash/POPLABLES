import re
from rest_framework import serializers
from .models import StoreSettings, WhatsAppEnquiry, WhatsAppEnquiryItem


def normalize_indian_mobile(value: str) -> str:
    digits = re.sub(r"[^\d]", "", value or "")
    if digits.startswith("91") and len(digits) == 12:
        digits = digits[2:]
    elif digits.startswith("0") and len(digits) == 11:
        digits = digits[1:]
    if not re.match(r"^[6-9]\d{9}$", digits):
        raise serializers.ValidationError("Enter a valid 10-digit Indian mobile number.")
    return digits


class StoreSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = StoreSettings
        fields = (
            "id",
            "brand_name",
            "logo_url",
            "logo_public_id",
            "whatsapp_number",
            "contact_email",
            "instagram_url",
            "facebook_url",
            "store_description",
            "currency",
            "announcement_text",
            "updated_at",
        )
        read_only_fields = ("id", "updated_at")

    def validate_whatsapp_number(self, value: str) -> str:
        cleaned = re.sub(r"[^\d]", "", value)
        if len(cleaned) < 8 or len(cleaned) > 15:
            raise serializers.ValidationError(
                "Enter a valid WhatsApp number with country code (8–15 digits)."
            )
        return cleaned


class CheckoutItemInputSerializer(serializers.Serializer):
    product_id = serializers.UUIDField()
    size = serializers.CharField(max_length=40)
    colour = serializers.CharField(max_length=60)
    quantity = serializers.IntegerField(min_value=1, max_value=20)


class CartValidateSerializer(serializers.Serializer):
    items = CheckoutItemInputSerializer(many=True, allow_empty=False)


class CheckoutPrepareSerializer(serializers.Serializer):
    full_name = serializers.CharField(max_length=160)
    mobile_number = serializers.CharField(max_length=20)
    alternate_phone = serializers.CharField(max_length=20, required=False, allow_blank=True)
    address = serializers.CharField(max_length=500)
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    pin_code = serializers.CharField(max_length=10)
    delivery_instructions = serializers.CharField(max_length=500, required=False, allow_blank=True)
    items = CheckoutItemInputSerializer(many=True, allow_empty=False)

    def validate_full_name(self, value: str) -> str:
        cleaned = value.strip()
        if len(cleaned) < 2:
            raise serializers.ValidationError("Please enter your full name.")
        return cleaned

    def validate_mobile_number(self, value: str) -> str:
        return normalize_indian_mobile(value)

    def validate_alternate_phone(self, value: str) -> str:
        if not value or not value.strip():
            return ""
        return normalize_indian_mobile(value)

    def validate_pin_code(self, value: str) -> str:
        cleaned = re.sub(r"\s+", "", value or "")
        if not re.match(r"^[1-9][0-9]{5}$", cleaned):
            raise serializers.ValidationError("Enter a valid 6-digit Indian PIN code.")
        return cleaned


class AdminEnquiryCreateSerializer(CheckoutPrepareSerializer):
    status = serializers.ChoiceField(
        choices=WhatsAppEnquiry.STATUS_CHOICES,
        required=False,
        default=WhatsAppEnquiry.STATUS_CONFIRMED,
    )


class AdminEnquiryStatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=WhatsAppEnquiry.STATUS_CHOICES)


class WhatsAppEnquiryItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = WhatsAppEnquiryItem
        fields = (
            "id",
            "product_id",
            "product_name",
            "sku",
            "slug",
            "size",
            "colour",
            "quantity",
            "unit_price",
            "line_total",
        )


class WhatsAppEnquirySerializer(serializers.ModelSerializer):
    items = WhatsAppEnquiryItemSerializer(many=True, read_only=True)

    class Meta:
        model = WhatsAppEnquiry
        fields = (
            "id",
            "order_reference",
            "full_name",
            "mobile_number",
            "alternate_phone",
            "address",
            "city",
            "state",
            "pin_code",
            "delivery_instructions",
            "subtotal",
            "total",
            "currency",
            "status",
            "items",
            "created_at",
        )
