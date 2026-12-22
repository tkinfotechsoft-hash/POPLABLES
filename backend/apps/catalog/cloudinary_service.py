import cloudinary.uploader
from django.conf import settings
from PIL import Image
from rest_framework.exceptions import ValidationError

ALLOWED_IMAGE_FORMATS = {"JPEG", "JPG", "PNG", "WEBP", "AVIF"}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB


def validate_image_file(file_obj) -> None:
    """Validate uploaded file size and actual image header via Pillow."""
    if file_obj.size > MAX_UPLOAD_BYTES:
        raise ValidationError("Image file size cannot exceed 10 MB.")
    try:
        img = Image.open(file_obj)
        img.verify()
        if (img.format or "").upper() not in ALLOWED_IMAGE_FORMATS:
            raise ValidationError("Unsupported image format. Allowed: JPEG, PNG, WEBP.")
    except ValidationError:
        raise
    except Exception:
        raise ValidationError("Invalid or corrupted image file.")
    finally:
        file_obj.seek(0)


def upload_to_cloudinary(file_obj, folder: str = "poplabels/products") -> dict:
    """Upload a validated image file to Cloudinary and return URL + public_id."""
    if not (
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    ):
        raise ValidationError(
            "Cloudinary credentials are not configured on the server. "
            "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
        )

    validate_image_file(file_obj)
    result = cloudinary.uploader.upload(
        file_obj,
        folder=folder,
        resource_type="image",
        quality="auto",
        fetch_format="auto",
    )
    return {
        "image_url": result["secure_url"],
        "public_id": result["public_id"],
        "width": result.get("width"),
        "height": result.get("height"),
    }


def delete_from_cloudinary(public_id: str) -> None:
    """Safely remove an asset from Cloudinary if credentials are present."""
    if not public_id:
        return
    if (
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    ):
        try:
            cloudinary.uploader.destroy(public_id, resource_type="image")
        except Exception:
            # Log or ignore remote cleanup failure so DB delete isn't blocked
            pass
