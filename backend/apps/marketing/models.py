import uuid
from django.db import models
from apps.catalog.models import Product


class Banner(models.Model):
    """Homepage editorial hero/promotional banner."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    heading = models.CharField(max_length=180)
    subtitle = models.CharField(max_length=320, blank=True)
    cta_text = models.CharField(max_length=60, default="Explore Collection")
    destination_url = models.CharField(max_length=300, default="/new-arrivals")
    desktop_image_url = models.URLField(max_length=500, blank=True)
    desktop_public_id = models.CharField(max_length=255, blank=True)
    mobile_image_url = models.URLField(max_length=500, blank=True)
    mobile_public_id = models.CharField(max_length=255, blank=True)
    desktop_video_url = models.URLField(max_length=500, blank=True)
    desktop_video_public_id = models.CharField(max_length=255, blank=True)
    mobile_video_url = models.URLField(max_length=500, blank=True)
    mobile_video_public_id = models.CharField(max_length=255, blank=True)
    carousel_images = models.JSONField(default=list, blank=True)
    carousel_mode = models.CharField(
        max_length=10,
        choices=[("auto", "Automatic"), ("manual", "Manual")],
        default="auto",
    )
    display_order = models.PositiveIntegerField(default=0)
    is_visible = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "banners"
        ordering = ["display_order", "-created_at"]

    def __str__(self) -> str:
        return self.heading


class Offer(models.Model):
    """Promotional offer / discount campaign."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=180)
    description = models.TextField(blank=True)
    badge_text = models.CharField(max_length=60, blank=True, help_text="e.g. SEASONAL EDIT or UP TO 30% OFF")
    start_date = models.DateTimeField()
    end_date = models.DateTimeField()
    is_active = models.BooleanField(default=True)
    products = models.ManyToManyField(Product, blank=True, related_name="offers")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "offers"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return self.title
