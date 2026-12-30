from rest_framework import serializers
from .models import BusinessResource


class BusinessResourceSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = BusinessResource
        fields = [
            'id',
            'title',
            'category',
            'category_display',
            'description',
            'organization',
            'url',
            'eligibility',
            'is_featured',
            'created_at',
            'updated_at',
        ]
