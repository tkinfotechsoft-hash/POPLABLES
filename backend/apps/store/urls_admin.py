from django.urls import path
from .views import AdminEnquiryDetailView, AdminEnquiryListView, AdminStoreSettingsView

urlpatterns = [
    path("settings/", AdminStoreSettingsView.as_view(), name="admin-store-settings"),
    path("enquiries/", AdminEnquiryListView.as_view(), name="admin-enquiries"),
    path("enquiries/<uuid:pk>/", AdminEnquiryDetailView.as_view(), name="admin-enquiry-detail"),
]
