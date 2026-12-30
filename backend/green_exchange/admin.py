from django.contrib import admin
from .models import MaterialInterest, MaterialListing


@admin.register(MaterialListing)
class MaterialListingAdmin(admin.ModelAdmin):
    list_display = ['title', 'owner', 'category', 'quantity', 'unit', 'price_type', 'status', 'created_at']
    list_filter = ['category', 'condition', 'price_type', 'status']
    search_fields = ['title', 'description', 'location']


@admin.register(MaterialInterest)
class MaterialInterestAdmin(admin.ModelAdmin):
    list_display = ['material', 'interested_user', 'quantity_needed', 'status', 'created_at']
    list_filter = ['status']
