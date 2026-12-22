from django.core.cache import cache


def invalidate_public_cache() -> None:
    """Clear cached public storefront payloads after any admin write."""
    cache.clear()
