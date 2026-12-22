from django.core.exceptions import ValidationError as DjangoValidationError
from django.db import transaction
from rest_framework import serializers

from .models import Category, Product, ProductImage, ProductVariant


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.IntegerField(source="published_product_count", read_only=True, default=0)

    class Meta:
        model = Category
        fields = (
            "id",
            "name",
            "slug",
            "gender",
            "description",
            "image_url",
            "image_public_id",
            "display_order",
            "is_active",
            "product_count",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "created_at", "updated_at", "product_count")
        extra_kwargs = {"slug": {"required": False, "allow_blank": True}}


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ("id", "image_url", "public_id", "alt_text", "is_primary", "display_order")
        read_only_fields = ("id",)


class ProductVariantSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariant
        fields = ("id", "size", "colour", "colour_hex", "is_available")
        read_only_fields = ("id",)


class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    category_slug = serializers.CharField(source="category.slug", read_only=True)
    primary_image = serializers.SerializerMethodField()
    images = ProductImageSerializer(many=True, read_only=True)
    available_colours = serializers.SerializerMethodField()
    available_sizes = serializers.SerializerMethodField()
    effective_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = Product
        fields = (
            "id",
            "name",
            "sku",
            "slug",
            "gender",
            "category",
            "category_name",
            "category_slug",
            "subcategory",
            "regular_price",
            "offer_price",
            "effective_price",
            "discount_percentage",
            "in_stock",
            "is_featured",
            "is_new_arrival",
            "is_trending",
            "is_bestseller",
            "is_published",
            "primary_image",
            "images",
            "available_colours",
            "available_sizes",
            "created_at",
            "updated_at",
        )

    def get_primary_image(self, obj):
        imgs = list(obj.images.all())
        if not imgs:
            return None
        primary = next((img for img in imgs if img.is_primary), imgs[0])
        return ProductImageSerializer(primary).data

    def get_available_colours(self, obj):
        seen = {}
        for v in obj.variants.all():
            if v.is_available and v.colour not in seen:
                seen[v.colour] = {"colour": v.colour, "colour_hex": v.colour_hex}
        return list(seen.values())

    def get_available_sizes(self, obj):
        seen = []
        for v in obj.variants.all():
            if v.is_available and v.size not in seen:
                seen.append(v.size)
        return seen


class ProductDetailSerializer(ProductListSerializer):
    variants = ProductVariantSerializer(many=True, read_only=True)
    category_detail = CategorySerializer(source="category", read_only=True)

    class Meta(ProductListSerializer.Meta):
        fields = ProductListSerializer.Meta.fields + (
            "description",
            "fabric_care",
            "variants",
            "category_detail",
        )


class ProductWriteSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, required=False)
    variants = ProductVariantSerializer(many=True, required=False)

    class Meta:
        model = Product
        fields = (
            "id",
            "name",
            "sku",
            "slug",
            "gender",
            "category",
            "subcategory",
            "description",
            "fabric_care",
            "regular_price",
            "offer_price",
            "in_stock",
            "is_featured",
            "is_new_arrival",
            "is_trending",
            "is_bestseller",
            "is_published",
            "images",
            "variants",
        )
        read_only_fields = ("id",)
        extra_kwargs = {"slug": {"required": False, "allow_blank": True}}

    def validate(self, attrs):
        regular = attrs.get("regular_price", getattr(self.instance, "regular_price", None))
        offer = attrs.get("offer_price", getattr(self.instance, "offer_price", None))
        if regular is not None and regular <= 0:
            raise serializers.ValidationError({"regular_price": "Regular price must be greater than 0."})
        if offer is not None:
            if offer <= 0:
                raise serializers.ValidationError({"offer_price": "Offer price must be greater than 0."})
            if regular is not None and offer >= regular:
                raise serializers.ValidationError({"offer_price": "Offer price must be lower than regular price."})
        return attrs

    def _sync_images(self, product: Product, images_data: list):
        product.images.all().delete()
        if not images_data:
            return
        has_primary = any(img.get("is_primary") for img in images_data)
        objs = []
        for idx, img in enumerate(images_data):
            is_primary = bool(img.get("is_primary")) if has_primary else (idx == 0)
            objs.append(
                ProductImage(
                    product=product,
                    image_url=img["image_url"],
                    public_id=img["public_id"],
                    alt_text=img.get("alt_text", product.name),
                    is_primary=is_primary,
                    display_order=img.get("display_order", idx),
                )
            )
        ProductImage.objects.bulk_create(objs)

    def _sync_variants(self, product: Product, variants_data: list):
        product.variants.all().delete()
        if not variants_data:
            return
        seen = set()
        objs = []
        for v in variants_data:
            size = v["size"].strip()
            colour = v["colour"].strip()
            key = (size.lower(), colour.lower())
            if key in seen:
                continue
            seen.add(key)
            objs.append(
                ProductVariant(
                    product=product,
                    size=size,
                    colour=colour,
                    colour_hex=v.get("colour_hex", "#171717"),
                    is_available=v.get("is_available", True),
                )
            )
        ProductVariant.objects.bulk_create(objs)

    @transaction.atomic
    def create(self, validated_data):
        images_data = validated_data.pop("images", [])
        variants_data = validated_data.pop("variants", [])
        try:
            product = Product.objects.create(**validated_data)
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.message_dict if hasattr(exc, "message_dict") else exc.messages)
        self._sync_images(product, images_data)
        self._sync_variants(product, variants_data)
        return product

    @transaction.atomic
    def update(self, instance, validated_data):
        images_data = validated_data.pop("images", None)
        variants_data = validated_data.pop("variants", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        try:
            instance.save()
        except DjangoValidationError as exc:
            raise serializers.ValidationError(exc.message_dict if hasattr(exc, "message_dict") else exc.messages)
        if images_data is not None:
            self._sync_images(instance, images_data)
        if variants_data is not None:
            self._sync_variants(instance, variants_data)
        return instance
