from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import EntrepreneurProfile, User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['username', 'email', 'first_name', 'last_name', 'role', 'is_active', 'created_at']
    list_filter = ['role', 'is_active', 'is_demo']
    fieldsets = BaseUserAdmin.fieldsets + (
        ('HERBIZ Details', {'fields': ('role', 'phone', 'location', 'is_demo')}),
    )


@admin.register(EntrepreneurProfile)
class EntrepreneurProfileAdmin(admin.ModelAdmin):
    list_display = ['business_name', 'user', 'business_category', 'location', 'is_verified', 'created_at']
    list_filter = ['business_category', 'is_verified']
    search_fields = ['business_name', 'user__username', 'location']
