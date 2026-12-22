from django.contrib import admin
from .models import StoreSettings, WhatsAppEnquiry, WhatsAppEnquiryItem


class WhatsAppEnquiryItemInline(admin.TabularInline):
    model = WhatsAppEnquiryItem
    extra = 0
    readonly_fields = ("product_id", "product_name", "sku", "size", "colour", "quantity", "unit_price", "line_total")


@admin.register(WhatsAppEnquiry)
class WhatsAppEnquiryAdmin(admin.ModelAdmin):
    list_display = ("order_reference", "full_name", "mobile_number", "city", "total", "status", "created_at")
    readonly_fields = ("order_reference", "subtotal", "total", "created_at")
    inlines = [WhatsAppEnquiryItemInline]


admin.site.register(StoreSettings)
