from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from .models import AdminUser


@admin.register(AdminUser)
class CustomAdminUserAdmin(UserAdmin):
    list_display = ("username", "email", "full_name", "is_staff", "is_active", "created_at")
    fieldsets = UserAdmin.fieldsets + (("Profile", {"fields": ("full_name",)}),)
