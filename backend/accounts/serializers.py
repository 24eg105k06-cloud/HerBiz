from django.contrib.auth import authenticate, get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from .models import EntrepreneurProfile

User = get_user_model()


class EntrepreneurProfileSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(
        source='get_business_category_display',
        read_only=True,
    )
    owner_name = serializers.SerializerMethodField()
    owner_username = serializers.CharField(source='user.username', read_only=True)
    user_id = serializers.IntegerField(source='user.id', read_only=True)
    products_count = serializers.SerializerMethodField()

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
            'website',
            'instagram_handle',
            'whatsapp_number',
            'years_active',
            'profile_image',
            'is_verified',
            'products_count',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'is_verified', 'created_at', 'updated_at']

    def get_owner_name(self, obj):
        return obj.user.get_full_name() or obj.user.username

    def get_products_count(self, obj):
        if hasattr(obj, 'products_count_annotated'):
            return obj.products_count_annotated
        return obj.user.products.filter(is_active=True).count()


class UserSerializer(serializers.ModelSerializer):
    entrepreneur_profile = EntrepreneurProfileSerializer(read_only=True)
    full_name = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id',
            'username',
            'email',
            'first_name',
            'last_name',
            'full_name',
            'role',
            'phone',
            'location',
            'is_demo',
            'entrepreneur_profile',
            'created_at',
            'updated_at',
        ]
        read_only_fields = ['id', 'is_demo', 'created_at', 'updated_at']

    def get_full_name(self, obj):
        return obj.get_full_name() or obj.username


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    # Optional entrepreneur profile fields collected during signup
    business_name = serializers.CharField(max_length=150, required=False, allow_blank=True)
    business_category = serializers.ChoiceField(
        choices=EntrepreneurProfile.CATEGORY_CHOICES,
        required=False,
        default='handmade',
    )
    tagline = serializers.CharField(max_length=200, required=False, allow_blank=True)
    bio = serializers.CharField(required=False, allow_blank=True)

    class Meta:
        model = User
        fields = [
            'username',
            'email',
            'first_name',
            'last_name',
            'phone',
            'location',
            'role',
            'password',
            'password_confirm',
            'business_name',
            'business_category',
            'tagline',
            'bio',
        ]

    def validate_email(self, value):
        value = value.strip().lower()
        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError('An account with this email already exists.')
        return value

    def validate_role(self, value):
        # Prevent self-assigning admin role via public registration
        if value not in (User.Role.ENTREPRENEUR, User.Role.CUSTOMER):
            raise serializers.ValidationError('Please select either Entrepreneur or Customer.')
        return value

    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError({'password_confirm': 'Passwords do not match.'})
        validate_password(attrs['password'])
        if attrs.get('role') == User.Role.ENTREPRENEUR and not attrs.get('business_name', '').strip():
            raise serializers.ValidationError(
                {'business_name': 'Business name is required for Entrepreneur accounts.'}
            )
        return attrs

    def create(self, validated_data):
        business_name = validated_data.pop('business_name', '').strip()
        business_category = validated_data.pop('business_category', 'handmade')
        tagline = validated_data.pop('tagline', '').strip()
        bio = validated_data.pop('bio', '').strip()
        validated_data.pop('password_confirm', None)
        password = validated_data.pop('password')

        user = User(**validated_data)
        user.set_password(password)
        user.save()

        if user.role == User.Role.ENTREPRENEUR:
            EntrepreneurProfile.objects.create(
                user=user,
                business_name=business_name,
                business_category=business_category,
                tagline=tagline,
                bio=bio,
                location=user.location,
                whatsapp_number=user.phone,
            )
        return user


class LoginSerializer(serializers.Serializer):
    identifier = serializers.CharField(
        help_text='Username or email address',
    )
    password = serializers.CharField(write_only=True)

    def validate(self, attrs):
        identifier = attrs.get('identifier', '').strip()
        password = attrs.get('password', '')

        if not identifier or not password:
            raise serializers.ValidationError('Please provide both email/username and password.')

        user = None
        if '@' in identifier:
            matched = User.objects.filter(email__iexact=identifier).first()
            if matched:
                user = authenticate(username=matched.username, password=password)
        else:
            user = authenticate(username=identifier, password=password)

        if not user:
            raise serializers.ValidationError('Invalid credentials. Please check your login details.')
        if not user.is_active:
            raise serializers.ValidationError('This account has been deactivated.')

        attrs['user'] = user
        return attrs


class ProfileUpdateSerializer(serializers.ModelSerializer):
    entrepreneur_profile = EntrepreneurProfileSerializer(required=False)

    class Meta:
        model = User
        fields = [
            'first_name',
            'last_name',
            'phone',
            'location',
            'entrepreneur_profile',
        ]

    def update(self, instance, validated_data):
        ep_data = validated_data.pop('entrepreneur_profile', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()

        if ep_data and instance.is_entrepreneur:
            profile, _ = EntrepreneurProfile.objects.get_or_create(
                user=instance,
                defaults={'business_name': f"{instance.get_full_name() or instance.username}'s Studio"},
            )
            for attr, value in ep_data.items():
                setattr(profile, attr, value)
            profile.save()
        return instance
