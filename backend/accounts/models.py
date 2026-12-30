from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Custom HERBIZ user model supporting Entrepreneur, Customer, and Admin roles."""

    class Role(models.TextChoices):
        ENTREPRENEUR = 'entrepreneur', 'Entrepreneur'
        CUSTOMER = 'customer', 'Customer'
        ADMIN = 'admin', 'Administrator'

    email = models.EmailField(unique=True)
    role = models.CharField(
        max_length=20,
        choices=Role.choices,
        default=Role.CUSTOMER,
    )
    phone = models.CharField(max_length=20, blank=True, default='')
    location = models.CharField(max_length=120, blank=True, default='')
    is_demo = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    REQUIRED_FIELDS = ['email']

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.get_full_name() or self.username} ({self.role})"

    @property
    def is_entrepreneur(self):
        return self.role == self.Role.ENTREPRENEUR

    @property
    def is_customer(self):
        return self.role == self.Role.CUSTOMER

    @property
    def is_admin_role(self):
        return self.role == self.Role.ADMIN or self.is_superuser


class EntrepreneurProfile(models.Model):
    """Extended business profile for women entrepreneurs on HERBIZ."""

    CATEGORY_CHOICES = [
        ('handmade', 'Handmade & Crafts'),
        ('fashion', 'Fashion & Textiles'),
        ('food', 'Homemade Food & Spices'),
        ('beauty', 'Organic Beauty & Wellness'),
        ('home_decor', 'Home Decor & Candles'),
        ('jewellery', 'Jewellery & Accessories'),
        ('eco', 'Eco-Friendly & Sustainable'),
        ('services', 'Creative & Digital Services'),
        ('other', 'Other'),
    ]

    user = models.OneToOneField(
        User,
        on_delete=models.CASCADE,
        related_name='entrepreneur_profile',
    )
    business_name = models.CharField(max_length=150)
    business_category = models.CharField(
        max_length=40,
        choices=CATEGORY_CHOICES,
        default='handmade',
    )
    tagline = models.CharField(max_length=200, blank=True, default='')
    bio = models.TextField(blank=True, default='')
    location = models.CharField(max_length=120, blank=True, default='')
    website = models.URLField(blank=True, default='')
    instagram_handle = models.CharField(max_length=80, blank=True, default='')
    whatsapp_number = models.CharField(max_length=20, blank=True, default='')
    years_active = models.PositiveIntegerField(default=0)
    profile_image = models.ImageField(
        upload_to='profiles/',
        blank=True,
        null=True,
    )
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['business_name']

    def __str__(self):
        return f"{self.business_name} - {self.user.username}"
