from decimal import Decimal, ROUND_HALF_UP
import uuid

from django.core.exceptions import ValidationError
from django.db import models
from django.utils.text import slugify


class GenderChoices(models.TextChoices):
    MEN = "men", "Men"
    WOMEN = "women", "Women"
    UNISEX = "unisex", "Unisex"


class Category(models.Model):
    """Dynamic clothing category managed by admin (Men's / Women's / Unisex)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=120)
    slug = models.SlugField(max_length=140, unique=True)
    gender = models.CharField(max_length=10, choices=GenderChoices.choices, default=GenderChoices.WOMEN)
    description = models.TextField(blank=True)
    image_url = models.URLField(max_length=500, blank=True)
    image_public_id = models.CharField(max_length=255, blank=True)
    display_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "categories"
        verbose_name_plural = "Categories"
        ordering = ["display_order", "name"]
        indexes = [
            models.Index(fields=["gender", "is_active"]),
            models.Index(fields=["display_order"]),
        ]

    def save(self, *args, **kwargs):
        if not self.slug:
            base = slugify(f"{self.gender}-{self.name}")
            self.slug = base
        super().save(*args, **kwargs)

    def __str__(self) -> str:
        return f"{self.name} ({self.get_gender_display()})"


class Product(models.Model):
    """Core clothing catalogue product."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=220)
    sku = models.CharField(max_length=80, unique=True)
    slug = models.SlugField(max_length=240, unique=True)
    gender = models.CharField(max_length=10, choices=GenderChoices.choices, default=GenderChoices.WOMEN)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    subcategory = models.CharField(max_length=120, blank=True)
    description = models.TextField(blank=True)
    fabric_care = models.TextField(blank=True, help_text="Optional material and care instructions")

    regular_price = models.DecimalField(max_digits=10, decimal_places=2)
    offer_price = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    discount_percentage = models.PositiveSmallIntegerField(default=0, editable=False)

    in_stock = models.BooleanField(default=True)
    is_featured = models.BooleanField(default=False)
    is_new_arrival = models.BooleanField(default=False)
    is_trending = models.BooleanField(default=False)
    is_bestseller = models.BooleanField(default=False)
    is_published = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "products"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["is_published", "gender"]),
            models.Index(fields=["is_published", "is_featured"]),
            models.Index(fields=["is_published", "is_new_arrival"]),
            models.Index(fields=["is_published", "is_trending"]),
            models.Index(fields=["is_published", "is_bestseller"]),
            models.Index(fields=["sku"]),
            models.Index(fields=["slug"]),
        ]

    def clean(self):
        if self.regular_price is not None and self.regular_price <= 0:
            raise ValidationError({"regular_price": "Regular price must be greater than 0."})
        if self.offer_price is not None:
            if self.offer_price <= 0:
                raise ValidationError({"offer_price": "Offer price must be greater than 0."})
            if self.regular_price is not None and self.offer_price >= self.regular_price:
                raise ValidationError({"offer_price": "Offer price must be lower than regular price."})

    def calculate_discount(self) -> int:
        if self.offer_price is not None and self.regular_price and self.offer_price < self.regular_price:
            pct = ((self.regular_price - self.offer_price) / self.regular_price) * Decimal("100")
            return int(pct.quantize(Decimal("1"), rounding=ROUND_HALF_UP))
        return 0

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(f"{self.name}-{self.sku}")[:240]
        self.discount_percentage = self.calculate_discount()
        self.full_clean()
        super().save(*args, **kwargs)

    @property
    def effective_price(self) -> Decimal:
        return self.offer_price if self.offer_price is not None else self.regular_price

    def __str__(self) -> str:
        return f"{self.name} ({self.sku})"


class ProductImage(models.Model):
    """Cloudinary-backed product image with ordering and primary flag."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="images")
    image_url = models.URLField(max_length=500)
    public_id = models.CharField(max_length=255)
    alt_text = models.CharField(max_length=220, blank=True)
    is_primary = models.BooleanField(default=False)
    display_order = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "product_images"
        ordering = ["-is_primary", "display_order", "created_at"]
        indexes = [
            models.Index(fields=["product", "is_primary", "display_order"]),
        ]

    def __str__(self) -> str:
        return f"Image for {self.product.sku} (primary={self.is_primary})"


class ProductVariant(models.Model):
    """Size and colour availability for a product."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="variants")
    size = models.CharField(max_length=30)
    colour = models.CharField(max_length=60)
    colour_hex = models.CharField(max_length=20, default="#171717")
    is_available = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "product_variants"
        unique_together = ("product", "size", "colour")
        ordering = ["size", "colour"]

    def __str__(self) -> str:
        return f"{self.product.sku} - {self.size} / {self.colour}"
