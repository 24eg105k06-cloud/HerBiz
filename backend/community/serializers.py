from django.contrib.auth import get_user_model
from rest_framework import serializers
from accounts.models import EntrepreneurProfile
from .models import ConnectionRequest

User = get_user_model()


class CommunityEntrepreneurSerializer(serializers.ModelSerializer):
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    owner_name = serializers.SerializerMethodField()
    owner_username = serializers.CharField(source='user.username', read_only=True)
    category_display = serializers.CharField(source='get_business_category_display', read_only=True)
    products_count = serializers.IntegerField(read_only=True, default=0)
    connection_status = serializers.SerializerMethodField()
    connection_id = serializers.SerializerMethodField()
    connection_direction = serializers.SerializerMethodField()

    class Meta:
        model = EntrepreneurProfile
        fields = [
            'id',
            'user_id',
            'owner_name',
            'owner_username',
            'business_name',
            'business_category',
            'category_display',
            'tagline',
            'bio',
            'location',
            'instagram_handle',
            'website',
            'years_active',
            'profile_image',
            'is_verified',
            'products_count',
            'connection_status',
            'connection_id',
            'connection_direction',
        ]

    def get_owner_name(self, obj):
        return obj.user.get_full_name() or obj.user.username

    def _get_relation(self, obj):
        relations = self.context.get('relations', {})
        return relations.get(obj.user_id)

    def get_connection_status(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated and request.user.id == obj.user_id:
            return 'self'
        rel = self._get_relation(obj)
        return rel.status if rel else 'none'

    def get_connection_id(self, obj):
        rel = self._get_relation(obj)
        return rel.id if rel else None

    def get_connection_direction(self, obj):
        request = self.context.get('request')
        rel = self._get_relation(obj)
        if not rel or not request or not request.user.is_authenticated:
            return None
        return 'sent' if rel.sender_id == request.user.id else 'received'


class ConnectionRequestSerializer(serializers.ModelSerializer):
    sender_name = serializers.SerializerMethodField()
    sender_business = serializers.SerializerMethodField()
    sender_location = serializers.SerializerMethodField()
    receiver_name = serializers.SerializerMethodField()
    receiver_business = serializers.SerializerMethodField()
    receiver_location = serializers.SerializerMethodField()

    class Meta:
        model = ConnectionRequest
        fields = [
            'id',
            'sender',
            'sender_name',
            'sender_business',
            'sender_location',
            'receiver',
            'receiver_name',
            'receiver_business',
            'receiver_location',
            'message',
            'status',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'sender', 'status', 'created_at', 'updated_at']

    def _name(self, user):
        return user.get_full_name() or user.username

    def _business(self, user):
        profile = getattr(user, 'entrepreneur_profile', None)
        return profile.business_name if profile else self._name(user)

    def _location(self, user):
        profile = getattr(user, 'entrepreneur_profile', None)
        return (profile.location if profile and profile.location else user.location) or ''

    def get_sender_name(self, obj):
        return self._name(obj.sender)

    def get_sender_business(self, obj):
        return self._business(obj.sender)

    def get_sender_location(self, obj):
        return self._location(obj.sender)

    def get_receiver_name(self, obj):
        return self._name(obj.receiver)

    def get_receiver_business(self, obj):
        return self._business(obj.receiver)

    def get_receiver_location(self, obj):
        return self._location(obj.receiver)

    def validate(self, attrs):
        request = self.context['request']
        receiver = attrs.get('receiver')
        if receiver == request.user:
            raise serializers.ValidationError({'receiver': 'You cannot connect with yourself.'})

        existing = ConnectionRequest.objects.filter(
            sender=request.user, receiver=receiver
        ).first() or ConnectionRequest.objects.filter(
            sender=receiver, receiver=request.user
        ).first()
        if existing:
            raise serializers.ValidationError(
                {'receiver': f'A connection already exists (status: {existing.status}).'}
            )
        return attrs
