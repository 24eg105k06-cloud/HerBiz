from django.contrib import admin
from .models import Product, ProductCategory, ProductEnquiry


@admin.register(ProductCategory)
class ProductCategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'icon', 'created_at']
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ['name', 'seller', 'category', 'price', 'stock_quantity', 'is_active', 'views_count']
    list_filter = ['category', 'is_active', 'is_featured']
    search_fields = ['name', 'description', 'seller__username']


@admin.register(ProductEnquiry)
class ProductEnquiryAdmin(admin.ModelAdmin):
    list_display = ['product', 'name', 'email', 'quantity', 'status', 'created_at']
    list_filter = ['status']
    search_fields = ['product__name', 'name', 'email']
