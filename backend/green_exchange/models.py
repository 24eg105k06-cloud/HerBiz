from decimal import Decimal
from django.conf import settings
from django.core.validators import MinValueValidator
from django.db import models


class MaterialListing(models.Model):
    CATEGORY_CHOICES = [
        ('fabric', 'Fabric & Textile Scraps'),
        ('packaging', 'Packaging & Boxes'),
        ('paper', 'Paper & Cardboard'),
        ('glass', 'Glass Jars & Bottles'),
        ('wood', 'Wood & Bamboo Offcuts'),
        ('metal', 'Metal Tins & Wire'),
        ('plastic', 'Reusable Plastic Containers'),
        ('organic', 'Organic & Botanical Waste'),
        ('other', 'Other Reusable Materials'),
    ]

    CONDITION_CHOICES = [
        ('new', 'Unused / Surplus New'),
        ('like_new', 'Like New'),
        ('good', 'Good Condition'),
        ('usable', 'Usable / Craft Grade'),
    ]

    PRICE_TYPE_CHOICES = [
        ('free', 'Free Pickup'),
        ('exchange', 'Swap / Exchange'),
        ('nominal', 'Nominal Cost'),
    ]

    STATUS_CHOICES = [
        ('available', 'Available'),
        ('reserved', 'Reserved'),
        ('exchanged', 'Exchanged'),
    ]

    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='material_listings',
    )
    title = models.CharField(max_length=160)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default='packaging')
    quantity = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        validators=[MinValueValidator(Decimal('0.01'))],
    )
    unit = models.CharField(max_length=30, default='kg')
    condition = models.CharField(max_length=20, choices=CONDITION_CHOICES, default='good')
    price_type = models.CharField(max_length=20, choices=PRICE_TYPE_CHOICES, default='free')
    price = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=Decimal('0.00'),
        validators=[MinValueValidator(Decimal('0.00'))],
    )
    location = models.CharField(max_length=140, blank=True, default='')
    description = models.TextField()
    image = models.ImageField(upload_to='materials/', blank=True, null=True)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='available')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.title} ({self.quantity} {self.unit})"


class MaterialInterest(models.Model):
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('accepted', 'Accepted'),
        ('declined', 'Declined'),
    ]

    material = models.ForeignKey(
        MaterialListing,
        on_delete=models.CASCADE,
        related_name='interests',
    )
    interested_user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='material_interests',
    )
    quantity_needed = models.CharField(max_length=60, blank=True, default='')
    message = models.TextField()
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']
        constraints = [
            models.UniqueConstraint(
                fields=['material', 'interested_user'],
                name='unique_material_interest',
            )
        ]

    def __str__(self):
        return f"{self.interested_user.username} interested in {self.material.title}"
