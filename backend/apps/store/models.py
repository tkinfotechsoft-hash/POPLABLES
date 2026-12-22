import uuid
from django.db import models


class StoreSettings(models.Model):
    """Singleton-like store configuration managed by admin."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    brand_name = models.CharField(max_length=120, default="POPLABELS")
    logo_url = models.URLField(max_length=500, blank=True)
    logo_public_id = models.CharField(max_length=255, blank=True)
    whatsapp_number = models.CharField(
        max_length=30,
        default="918072474131",
        help_text="International format without + or spaces, e.g. 918072474131",
    )
    contact_email = models.EmailField(default="concierge@poplabels.com")
    instagram_url = models.URLField(max_length=300, blank=True)
    facebook_url = models.URLField(max_length=300, blank=True)
    store_description = models.TextField(
        default="Contemporary luxury silhouettes crafted with timeless editorial minimalism."
    )
    currency = models.CharField(max_length=10, default="INR")
    announcement_text = models.CharField(
        max_length=240,
        default="NEW SEASON ARRIVALS — ORDER DIRECTLY VIA WHATSAPP",
    )
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "store_settings"
        verbose_name_plural = "Store Settings"

    @classmethod
    def get_solo(cls):
        obj = cls.objects.first()
        if obj is None:
            obj = cls.objects.create()
        return obj

    def __str__(self) -> str:
        return self.brand_name


class WhatsAppEnquiry(models.Model):
    """Records a checkout attempt / WhatsApp enquiry without deducting inventory or confirming an order."""

    STATUS_PENDING_WHATSAPP = "pending_whatsapp"
    STATUS_CONFIRMED = "confirmed"
    STATUS_PACKED = "packed"
    STATUS_SHIPPED = "shipped"
    STATUS_DELIVERED = "delivered"
    STATUS_CANCELLED = "cancelled"
    STATUS_FAKE = "fake"
    STATUS_CHOICES = [
        (STATUS_PENDING_WHATSAPP, "Pending WhatsApp Confirmation"),
        (STATUS_CONFIRMED, "Confirmed"),
        (STATUS_PACKED, "Packed"),
        (STATUS_SHIPPED, "Shipped"),
        (STATUS_DELIVERED, "Delivered"),
        (STATUS_CANCELLED, "Cancelled"),
        (STATUS_FAKE, "Fake"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    order_reference = models.CharField(max_length=40, unique=True, db_index=True)
    full_name = models.CharField(max_length=160)
    mobile_number = models.CharField(max_length=20)
    alternate_phone = models.CharField(max_length=20, blank=True)
    address = models.TextField()
    city = models.CharField(max_length=100)
    state = models.CharField(max_length=100)
    pin_code = models.CharField(max_length=10)
    delivery_instructions = models.TextField(blank=True)

    subtotal = models.DecimalField(max_digits=12, decimal_places=2)
    total = models.DecimalField(max_digits=12, decimal_places=2)
    currency = models.CharField(max_length=10, default="INR")
    status = models.CharField(max_length=30, choices=STATUS_CHOICES, default=STATUS_PENDING_WHATSAPP)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "whatsapp_enquiries"
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.order_reference} — {self.full_name}"


class WhatsAppEnquiryItem(models.Model):
    """Line item captured during a WhatsApp checkout attempt using authoritative backend pricing."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    enquiry = models.ForeignKey(WhatsAppEnquiry, on_delete=models.CASCADE, related_name="items")
    product_id = models.UUIDField()
    product_name = models.CharField(max_length=220)
    sku = models.CharField(max_length=80)
    slug = models.SlugField(max_length=240)
    size = models.CharField(max_length=40)
    colour = models.CharField(max_length=60)
    quantity = models.PositiveIntegerField()
    unit_price = models.DecimalField(max_digits=10, decimal_places=2)
    line_total = models.DecimalField(max_digits=12, decimal_places=2)

    class Meta:
        db_table = "whatsapp_enquiry_items"

    def __str__(self) -> str:
        return f"{self.product_name} x {self.quantity}"
