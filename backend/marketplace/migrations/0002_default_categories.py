from django.db import migrations
from django.utils.text import slugify

DEFAULT_CATEGORIES = [
    ('Handmade & Crafts', 'Handcrafted art, gifts, and artisan goods.', 'sparkles'),
    ('Fashion & Textiles', 'Handloom stoles, tote bags, apparel, and natural dyes.', 'shirt'),
    ('Homemade Food & Spices', 'Pickles, spice blends, nut butters, and small-batch treats.', 'utensils'),
    ('Organic Beauty & Wellness', 'Handcrafted skincare, soaps, and natural wellness goods.', 'sparkles'),
    ('Home Decor & Candles', 'Ceramic mugs, soy candles, planters, and artisanal accents.', 'home'),
    ('Jewellery & Accessories', 'Beaded jewellery, terracotta earrings, and handmade accessories.', 'gem'),
    ('Eco-Friendly & Sustainable', 'Zero-waste kitchen swaps, bamboo goods, and upcycled items.', 'leaf'),
    ('Creative & Digital Services', 'Design, photography, social media, and creative services.', 'palette'),
    ('Other', 'Other products and offerings by women entrepreneurs.', 'tag'),
]


def seed_default_categories(apps, schema_editor):
    ProductCategory = apps.get_model('marketplace', 'ProductCategory')
    for name, description, icon in DEFAULT_CATEGORIES:
        slug = slugify(name)
        if not ProductCategory.objects.filter(name=name).exists() and not ProductCategory.objects.filter(slug=slug).exists():
            ProductCategory.objects.create(
                name=name,
                slug=slug,
                description=description,
                icon=icon,
            )


def noop_reverse(apps, schema_editor):
    # Intentionally do not delete categories that products may reference.
    pass


class Migration(migrations.Migration):

    dependencies = [
        ('marketplace', '0001_initial'),
    ]

    operations = [
        migrations.RunPython(seed_default_categories, noop_reverse),
    ]
