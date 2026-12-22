from django.urls import path
from .views import PublicCategoryListView, PublicProductDetailView, PublicProductListView

urlpatterns = [
    path("products/", PublicProductListView.as_view(), name="public-product-list"),
    path("products/<slug:slug>/", PublicProductDetailView.as_view(), name="public-product-detail"),
    path("categories/", PublicCategoryListView.as_view(), name="public-category-list"),
]
