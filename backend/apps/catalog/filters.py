import django_filters
from .models import Product


class ProductFilter(django_filters.FilterSet):
    gender = django_filters.CharFilter(field_name="gender", lookup_expr="iexact")
    category = django_filters.CharFilter(field_name="category__slug", lookup_expr="iexact")
    category_id = django_filters.UUIDFilter(field_name="category__id")
    is_featured = django_filters.BooleanFilter(field_name="is_featured")
    is_new_arrival = django_filters.BooleanFilter(field_name="is_new_arrival")
    is_trending = django_filters.BooleanFilter(field_name="is_trending")
    is_bestseller = django_filters.BooleanFilter(field_name="is_bestseller")
    in_stock = django_filters.BooleanFilter(field_name="in_stock")
    on_offer = django_filters.BooleanFilter(method="filter_on_offer")
    min_price = django_filters.NumberFilter(field_name="regular_price", lookup_expr="gte")
    max_price = django_filters.NumberFilter(field_name="regular_price", lookup_expr="lte")

    class Meta:
        model = Product
        fields = [
            "gender",
            "category",
            "category_id",
            "is_featured",
            "is_new_arrival",
            "is_trending",
            "is_bestseller",
            "in_stock",
            "on_offer",
        ]

    def filter_on_offer(self, queryset, name, value):
        if value:
            return queryset.filter(offer_price__isnull=False, discount_percentage__gt=0)
        return queryset
