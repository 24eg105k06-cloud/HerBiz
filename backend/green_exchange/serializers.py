from rest_framework import serializers
from .models import MaterialInterest, MaterialListing


class MaterialListingSerializer(serializers.ModelSerializer):
    owner_id = serializers.IntegerField(source='owner.id', read_only=True)
    owner_name = serializers.SerializerMethodField()
    owner_business = serializers.SerializerMethodField()
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    condition_display = serializers.CharField(source='get_condition_display', read_only=True)
    price_type_display = serializers.CharField(source='get_price_type_display', read_only=True)
    status_display = serializers.CharField(source='get_status_display', read_only=True)
    interests_count = serializers.IntegerField(read_only=True, default=0)
    user_has_interest = serializers.SerializerMethodField()

    class Meta:
        model = MaterialListing
        fields = [
            'id',
            'owner_id',
            'owner_name',
            'owner_business',
            'title',
            'category',
            'category_display',
            'quantity',
            'unit',
            'condition',
            'condition_display',
            'price_type',
            'price_type_display',
            'price',
            'location',
            'description',
            'image',
            'status',
            'status_display',
            'interests_count',
            'user_has_interest',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']

    def get_owner_name(self, obj):
        return obj.owner.get_full_name() or obj.owner.username

    def get_owner_business(self, obj):
        profile = getattr(obj.owner, 'entrepreneur_profile', None)
        return profile.business_name if profile else self.get_owner_name(obj)

    def get_user_has_interest(self, obj):
        user_interest_ids = self.context.get('user_interest_ids', set())
        return obj.id in user_interest_ids


class MaterialInterestSerializer(serializers.ModelSerializer):
    material_title = serializers.CharField(source='material.title', read_only=True)
    material_owner_id = serializers.IntegerField(source='material.owner.id', read_only=True)
    interested_user_name = serializers.SerializerMethodField()
    interested_user_business = serializers.SerializerMethodField()
    interested_user_phone = serializers.CharField(source='interested_user.phone', read_only=True)
    interested_user_email = serializers.EmailField(source='interested_user.email', read_only=True)

    class Meta:
        model = MaterialInterest
        fields = [
            'id',
            'material',
            'material_title',
            'material_owner_id',
            'interested_user',
            'interested_user_name',
            'interested_user_business',
            'interested_user_phone',
            'interested_user_email',
            'quantity_needed',
            'message',
            'status',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'interested_user', 'created_at', 'updated_at']

    def get_interested_user_name(self, obj):
        return obj.interested_user.get_full_name() or obj.interested_user.username

    def get_interested_user_business(self, obj):
        profile = getattr(obj.interested_user, 'entrepreneur_profile', None)
        return profile.business_name if profile else self.get_interested_user_name(obj)

    def validate(self, attrs):
        request = self.context['request']
        if self.instance is None:
            material = attrs.get('material')
            if material.owner == request.user:
                raise serializers.ValidationError({'material': 'You cannot express interest in your own listing.'})
            if MaterialInterest.objects.filter(material=material, interested_user=request.user).exists():
                raise serializers.ValidationError({'material': 'You have already shown interest in this material.'})
        return attrs
