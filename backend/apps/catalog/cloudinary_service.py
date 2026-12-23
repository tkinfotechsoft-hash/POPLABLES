import os
import uuid
import cloudinary.uploader
from django.conf import settings
from django.core.files.storage import default_storage
from PIL import Image
from rest_framework.exceptions import ValidationError

ALLOWED_IMAGE_FORMATS = {"JPEG", "JPG", "PNG", "WEBP", "AVIF"}
ALLOWED_VIDEO_EXTENSIONS = {".mp4", ".webm", ".mov"}
MAX_UPLOAD_BYTES = 10 * 1024 * 1024  # 10 MB
MAX_VIDEO_UPLOAD_BYTES = 50 * 1024 * 1024  # 50 MB


def validate_video_file(file_obj) -> None:
    """Validate uploaded video file size and extension."""
    if file_obj.size > MAX_VIDEO_UPLOAD_BYTES:
        raise ValidationError("Video file size cannot exceed 50 MB.")
    ext = os.path.splitext(file_obj.name or "")[1].lower()
    if ext not in ALLOWED_VIDEO_EXTENSIONS:
        raise ValidationError("Unsupported video format. Allowed: MP4, WEBM, MOV.")
    file_obj.seek(0)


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


def upload_to_cloudinary(
    file_obj,
    folder: str = "poplabels/products",
    request=None,
    resource_type: str = "image",
) -> dict:
    """Upload a validated image or video file to Cloudinary, or local media in DEBUG when Cloudinary is unset."""
    is_video = resource_type == "video"
    if is_video:
        validate_video_file(file_obj)
    else:
        validate_image_file(file_obj)

    has_cloudinary = bool(
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    )

    if not has_cloudinary:
        if not settings.DEBUG:
            raise ValidationError(
                "Cloudinary credentials are not configured on the server. "
                "Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
            )
        ext = os.path.splitext(file_obj.name)[1].lower() or (".mp4" if is_video else ".jpg")
        rel_path = f"uploads/{uuid.uuid4().hex}{ext}"
        saved_path = default_storage.save(rel_path, file_obj)
        media_url = f"{settings.MEDIA_URL}{saved_path}"
        full_url = request.build_absolute_uri(media_url) if request else media_url
        return {
            "image_url": full_url,
            "public_id": f"local:{saved_path}",
            "width": None,
            "height": None,
        }

    upload_kwargs = {
        "folder": folder,
        "resource_type": "video" if is_video else "image",
    }
    if not is_video:
        upload_kwargs.update(
            {
                "quality": "auto",
                "fetch_format": "auto",
                "width": 1600,
                "crop": "limit",
            }
        )

    result = cloudinary.uploader.upload(file_obj, **upload_kwargs)
    return {
        "image_url": result["secure_url"],
        "public_id": result["public_id"],
        "width": result.get("width"),
        "height": result.get("height"),
    }


def delete_from_cloudinary(public_id: str) -> None:
    """Safely remove an asset from Cloudinary (or local media if prefixed with local:)."""
    if not public_id:
        return
    if public_id.startswith("local:"):
        rel_path = public_id[len("local:"):]
        if default_storage.exists(rel_path):
            default_storage.delete(rel_path)
        return
    if (
        settings.CLOUDINARY_CLOUD_NAME
        and settings.CLOUDINARY_API_KEY
        and settings.CLOUDINARY_API_SECRET
    ):
        try:
            cloudinary.uploader.destroy(public_id, resource_type="image")
        except Exception:
            pass
