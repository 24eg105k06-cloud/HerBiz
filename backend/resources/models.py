from django.db import models


class BusinessResource(models.Model):
    CATEGORY_CHOICES = [
        ('government_scheme', 'Government Schemes'),
        ('learning', 'Business Learning Materials'),
        ('training', 'Training Programmes'),
        ('financial_literacy', 'Financial Literacy'),
        ('marketing', 'Marketing Resources'),
        ('guidance', 'Entrepreneurship Guidance'),
    ]

    title = models.CharField(max_length=180)
    category = models.CharField(max_length=30, choices=CATEGORY_CHOICES, default='learning')
    description = models.TextField()
    organization = models.CharField(max_length=140, blank=True, default='')
    url = models.URLField(max_length=400)
    eligibility = models.CharField(max_length=250, blank=True, default='')
    is_featured = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-is_featured', 'category', 'title']

    def __str__(self):
        return f"{self.title} ({self.get_category_display()})"
