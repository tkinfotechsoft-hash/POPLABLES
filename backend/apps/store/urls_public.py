from django.urls import path
from .views import (
    PublicCartValidateView,
    PublicCheckoutPrepareView,
    PublicStoreSettingsView,
)

urlpatterns = [
    path("settings/", PublicStoreSettingsView.as_view(), name="public-store-settings"),
    path("cart/validate/", PublicCartValidateView.as_view(), name="public-cart-validate"),
    path("checkout/prepare/", PublicCheckoutPrepareView.as_view(), name="public-checkout-prepare"),
]
