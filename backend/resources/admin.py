from django.contrib import admin
from .models import BusinessResource


@admin.register(BusinessResource)
class BusinessResourceAdmin(admin.ModelAdmin):
    list_display = ['title', 'category', 'organization', 'is_featured', 'created_at']
    list_filter = ['category', 'is_featured']
    search_fields = ['title', 'organization', 'description']
