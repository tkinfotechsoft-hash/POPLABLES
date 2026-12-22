from datetime import timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from apps.catalog.models import Category, Product
from apps.marketing.models import Banner, Offer
from apps.store.models import StoreSettings

User = get_user_model()


class PopLabelsAPITests(APITestCase):
    def setUp(self):
        self.admin = User.objects.create_user(
            username="admin",
            email="admin@poplabels.com",
            password="StrongPassword123!",
            is_staff=True,
            is_superuser=True,
        )
        self.category_men = Category.objects.create(
            name="Shirts",
            slug="men-shirts",
            gender="men",
            display_order=1,
            is_active=True,
        )

    def _auth_admin(self):
        resp = self.client.post(
            "/api/v1/admin/auth/login/",
            {"username": "admin@poplabels.com", "password": "StrongPassword123!"},
            format="json",
        )
        self.assertEqual(resp.status_code, status.HTTP_200_OK)
        token = resp.data["access"]
        self.client.credentials(HTTP_AUTHORIZATION=f"Bearer {token}")

    def test_admin_endpoints_require_auth(self):
        resp = self.client.get("/api/v1/admin/dashboard/")
        self.assertEqual(resp.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_product_lifecycle_and_discount_calculation(self):
        self._auth_admin()

        # Create draft product
        payload = {
            "name": "Tailored Linen Shirt",
            "sku": "PL-M-SH-001",
            "gender": "men",
            "category": str(self.category_men.id),
            "description": "Breathable Italian linen shirt.",
            "regular_price": "4000.00",
            "offer_price": "3000.00",
            "in_stock": True,
            "is_featured": True,
            "is_new_arrival": True,
            "is_published": False,
            "images": [
                {
                    "image_url": "https://res.cloudinary.com/demo/image/upload/sample.jpg",
                    "public_id": "sample",
                    "is_primary": True,
                    "display_order": 0,
                }
            ],
            "variants": [
                {"size": "M", "colour": "Ivory", "colour_hex": "#F5F3EF", "is_available": True},
                {"size": "L", "colour": "Black", "colour_hex": "#171717", "is_available": True},
            ],
        }
        create_resp = self.client.post("/api/v1/admin/products/", payload, format="json")
        self.assertEqual(create_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_resp.data["discount_percentage"], 25)
        product_id = create_resp.data["id"]

        # Draft product must not appear in public API
        self.client.credentials()
        pub_resp = self.client.get("/api/v1/products/")
        self.assertEqual(pub_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(pub_resp.data["count"], 0)

        # Publish product
        self._auth_admin()
        patch_resp = self.client.patch(
            f"/api/v1/admin/products/{product_id}/",
            {"is_published": True},
            format="json",
        )
        self.assertEqual(patch_resp.status_code, status.HTTP_200_OK)

        # Now visible in public API
        self.client.credentials()
        pub_resp2 = self.client.get("/api/v1/products/?gender=men")
        self.assertEqual(pub_resp2.data["count"], 1)
        slug = pub_resp2.data["results"][0]["slug"]

        detail_resp = self.client.get(f"/api/v1/products/{slug}/")
        self.assertEqual(detail_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(len(detail_resp.data["variants"]), 2)

        # Category deletion protection while product exists
        self._auth_admin()
        del_cat = self.client.delete(f"/api/v1/admin/categories/{self.category_men.id}/")
        self.assertEqual(del_cat.status_code, status.HTTP_400_BAD_REQUEST)

    def test_store_settings_and_marketing(self):
        self._auth_admin()
        settings_resp = self.client.put(
            "/api/v1/admin/settings/",
            {"whatsapp_number": "+91 98765-43210", "currency": "INR"},
            format="json",
        )
        self.assertEqual(settings_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(settings_resp.data["whatsapp_number"], "919876543210")

        banner_resp = self.client.post(
            "/api/v1/admin/banners/",
            {
                "heading": "AUTUMN EDIT",
                "subtitle": "Minimalist Tailoring",
                "cta_text": "Shop Now",
                "destination_url": "/men",
                "desktop_image_url": "https://res.cloudinary.com/demo/image/upload/sample.jpg",
                "is_visible": True,
            },
            format="json",
        )
        self.assertEqual(banner_resp.status_code, status.HTTP_201_CREATED)

        now = timezone.now()
        offer_resp = self.client.post(
            "/api/v1/admin/offers/",
            {
                "title": "Private Sale",
                "badge_text": "25% OFF",
                "start_date": (now - timedelta(days=1)).isoformat(),
                "end_date": (now + timedelta(days=5)).isoformat(),
                "is_active": True,
            },
            format="json",
        )
        self.assertEqual(offer_resp.status_code, status.HTTP_201_CREATED)

    def test_checkout_prepare_authoritative_pricing_and_validation(self):
        StoreSettings.objects.create(whatsapp_number="919876543210", currency="INR")
        product = Product.objects.create(
            name="Silk Evening Shirt",
            sku="PL-W-SH-009",
            gender="men",
            category=self.category_men,
            regular_price=Decimal("5000.00"),
            offer_price=Decimal("3500.00"),
            in_stock=True,
            is_published=True,
        )

        # Invalid Indian mobile / PIN must be rejected
        bad_resp = self.client.post(
            "/api/v1/checkout/prepare/",
            {
                "full_name": "Aarav",
                "mobile_number": "12345",
                "address": "12 Marine Drive",
                "city": "Mumbai",
                "state": "Maharashtra",
                "pin_code": "000111",
                "items": [
                    {"product_id": str(product.id), "size": "M", "colour": "Ivory", "quantity": 2}
                ],
            },
            format="json",
        )
        self.assertEqual(bad_resp.status_code, status.HTTP_400_BAD_REQUEST)

        # Valid checkout computes authoritative 3500 * 2 = 7000.00 and returns store WhatsApp
        ok_resp = self.client.post(
            "/api/v1/checkout/prepare/",
            {
                "full_name": "Aarav Sharma",
                "mobile_number": "+91 9876543210",
                "address": "12 Marine Drive",
                "city": "Mumbai",
                "state": "Maharashtra",
                "pin_code": "400001",
                "items": [
                    {"product_id": str(product.id), "size": "M", "colour": "Ivory", "quantity": 2}
                ],
            },
            format="json",
        )
        self.assertEqual(ok_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(ok_resp.data["status"], "pending_whatsapp")
        self.assertEqual(ok_resp.data["whatsapp_number"], "919876543210")
        self.assertEqual(Decimal(ok_resp.data["total"]), Decimal("7000.00"))
        self.assertTrue(ok_resp.data["order_reference"].startswith("PL-"))

        # Admin can view the pending enquiry, update process status, and auto-delete if marked fake
        self._auth_admin()
        enq_resp = self.client.get("/api/v1/admin/enquiries/")
        self.assertEqual(enq_resp.status_code, status.HTTP_200_OK)
        self.assertEqual(enq_resp.data["count"], 1)
        enq_id = enq_resp.data["results"][0]["id"]

        patch_ok = self.client.patch(
            f"/api/v1/admin/enquiries/{enq_id}/",
            {"status": "confirmed"},
            format="json",
        )
        self.assertEqual(patch_ok.status_code, status.HTTP_200_OK)
        self.assertEqual(patch_ok.data["status"], "confirmed")

        patch_fake = self.client.patch(
            f"/api/v1/admin/enquiries/{enq_id}/",
            {"status": "fake"},
            format="json",
        )
        self.assertEqual(patch_fake.status_code, status.HTTP_200_OK)
        self.assertTrue(patch_fake.data["deleted"])
        self.assertEqual(self.client.get("/api/v1/admin/enquiries/").data["count"], 0)

        # Admin can add a manual order
        manual_resp = self.client.post(
            "/api/v1/admin/enquiries/",
            {
                "full_name": "Vikram Rao",
                "mobile_number": "9876543210",
                "address": "45 Indiranagar",
                "city": "Bengaluru",
                "state": "Karnataka",
                "pin_code": "560038",
                "status": "packed",
                "items": [
                    {"product_id": str(product.id), "size": "L", "colour": "Black", "quantity": 1}
                ],
            },
            format="json",
        )
        self.assertEqual(manual_resp.status_code, status.HTTP_201_CREATED)
        self.assertEqual(manual_resp.data["status"], "packed")
