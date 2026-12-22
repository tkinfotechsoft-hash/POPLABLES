from django.urls import path
from .views import PublicBannerListView, PublicOfferListView

urlpatterns = [
    path("banners/", PublicBannerListView.as_view(), name="public-banner-list"),
    path("offers/", PublicOfferListView.as_view(), name="public-offer-list"),
]
