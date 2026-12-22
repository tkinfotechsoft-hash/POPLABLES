from django.contrib import admin
from .models import Category, Product, ProductImage, ProductVariant


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


class ProductVariantInline(admin.TabularInline):
    model = ProductVariant
    extra = 1


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "gender", "display_order", "is_active")
    list_filter = ("gender", "is_active")
    prepopulated_fields = {"slug": ("name",)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("name", "sku", "gender", "category", "regular_price", "offer_price", "is_published")
    list_filter = ("gender", "is_published", "is_featured", "is_new_arrival", "in_stock")
    search_fields = ("name", "sku")
    inlines = [ProductImageInline, ProductVariantInline]
