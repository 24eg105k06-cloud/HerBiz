from rest_framework import serializers
from .models import Product, ProductCategory, ProductEnquiry


class ProductCategorySerializer(serializers.ModelSerializer):
    products_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = ProductCategory
        fields = ['id', 'name', 'slug', 'description', 'icon', 'products_count']


class ProductSerializer(serializers.ModelSerializer):
    seller_name = serializers.SerializerMethodField()
    seller_business = serializers.SerializerMethodField()
    seller_location = serializers.SerializerMethodField()
    seller_phone = serializers.CharField(source='seller.phone', read_only=True)
    seller_whatsapp = serializers.SerializerMethodField()
    seller_instagram = serializers.SerializerMethodField()
    seller_id = serializers.IntegerField(source='seller.id', read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True, default='General')
    category_slug = serializers.CharField(source='category.slug', read_only=True, default='')
    enquiries_count = serializers.IntegerField(read_only=True, default=0)

    class Meta:
        model = Product
        fields = [
            'id',
            'seller_id',
            'seller_name',
            'seller_business',
            'seller_location',
            'seller_phone',
            'seller_whatsapp',
            'seller_instagram',
            'category',
            'category_name',
            'category_slug',
            'name',
            'description',
            'price',
            'stock_quantity',
            'unit',
            'image',
            'is_active',
            'is_featured',
            'views_count',
            'enquiries_count',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'views_count', 'is_featured', 'created_at', 'updated_at']

    def get_seller_name(self, obj):
        return obj.seller.get_full_name() or obj.seller.username

    def get_seller_business(self, obj):
        profile = getattr(obj.seller, 'entrepreneur_profile', None)
        return profile.business_name if profile else self.get_seller_name(obj)

    def get_seller_location(self, obj):
        profile = getattr(obj.seller, 'entrepreneur_profile', None)
        return (profile.location if profile and profile.location else obj.seller.location) or ''

    def get_seller_whatsapp(self, obj):
        profile = getattr(obj.seller, 'entrepreneur_profile', None)
        return (profile.whatsapp_number if profile and profile.whatsapp_number else obj.seller.phone) or ''

    def get_seller_instagram(self, obj):
        profile = getattr(obj.seller, 'entrepreneur_profile', None)
        return profile.instagram_handle if profile else ''

    def validate_price(self, value):
        if value <= 0:
            raise serializers.ValidationError('Price must be greater than zero.')
        return value


class ProductEnquirySerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_price = serializers.DecimalField(
        source='product.price',
        max_digits=10,
        decimal_places=2,
        read_only=True,
    )
    seller_id = serializers.IntegerField(source='product.seller.id', read_only=True)
    seller_business = serializers.SerializerMethodField()
    buyer_username = serializers.CharField(source='buyer.username', read_only=True, default='')

    class Meta:
        model = ProductEnquiry
        fields = [
            'id',
            'product',
            'product_name',
            'product_price',
            'seller_id',
            'seller_business',
            'buyer',
            'buyer_username',
            'name',
            'email',
            'phone',
            'quantity',
            'message',
            'status',
            'seller_reply',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'buyer', 'created_at', 'updated_at']

    def get_seller_business(self, obj):
        profile = getattr(obj.product.seller, 'entrepreneur_profile', None)
        return profile.business_name if profile else (
            obj.product.seller.get_full_name() or obj.product.seller.username
        )

    def validate_message(self, value):
        if len(value.strip()) < 5:
            raise serializers.ValidationError('Please enter a brief message (at least 5 characters).')
        return value.strip()
