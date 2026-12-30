from datetime import timedelta
from decimal import Decimal
from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.utils import timezone
from PIL import Image, ImageDraw, ImageFont

from accounts.models import EntrepreneurProfile
from community.models import ConnectionRequest
from green_exchange.models import MaterialInterest, MaterialListing
from marketplace.models import Product, ProductCategory, ProductEnquiry
from resources.models import BusinessResource

User = get_user_model()


def _load_font(size):
    for name in ('arial.ttf', 'DejaVuSans.ttf', 'calibri.ttf'):
        try:
            return ImageFont.truetype(name, size)
        except OSError:
            continue
    return ImageFont.load_default()


def _make_card_image(title, subtitle, bg_hex, accent_hex, filename):
    """Create a clean, branded placeholder product/material image via Pillow."""
    w, h = 800, 600
    img = Image.new('RGB', (w, h), bg_hex)
    draw = ImageDraw.Draw(img)

    # Decorative soft geometric arcs/circles
    draw.ellipse((-120, -140, 320, 300), fill=accent_hex)
    draw.ellipse((540, 340, 960, 760), fill=accent_hex)

    # Inner refined frame
    draw.rounded_rectangle((46, 46, w - 46, h - 46), radius=28, outline='#FFFFFF', width=3)

    # Brand badge
    badge_font = _load_font(20)
    draw.rounded_rectangle((78, 78, 224, 118), radius=16, fill='#FFFFFF')
    draw.text((100, 88), 'HERBIZ', fill='#145C46', font=badge_font)

    # Title (wrapped cleanly)
    title_font = _load_font(44)
    words = title.split()
    lines = []
    cur = ''
    for word in words:
        test = f"{cur} {word}".strip()
        if len(test) > 20 and cur:
            lines.append(cur)
            cur = word
        else:
            cur = test
    if cur:
        lines.append(cur)

    y = 220
    for line in lines[:3]:
        draw.text((80, y), line, fill='#FFFFFF', font=title_font)
        y += 56

    # Subtitle
    sub_font = _load_font(26)
    draw.text((80, y + 18), subtitle[:42], fill='#F8F5EC', font=sub_font)

    # Bottom gold bar
    draw.rounded_rectangle((80, h - 98, 280, h - 88), radius=4, fill='#D4AF37')

    buf = BytesIO()
    img.save(buf, format='PNG')
    return ContentFile(buf.getvalue(), name=filename)


class Command(BaseCommand):
    help = 'Seed HERBIZ database with realistic demo entrepreneurs, products, resources, community & green exchange data.'

    def handle(self, *args, **options):
        self.stdout.write('Seeding HERBIZ database...')

        # 1. Users
        admin, created = User.objects.get_or_create(
            username='herbiz_admin',
            defaults={
                'email': 'admin@herbiz.demo',
                'first_name': 'HERBIZ',
                'last_name': 'Admin',
                'role': User.Role.ADMIN,
                'is_staff': True,
                'is_superuser': True,
                'is_demo': True,
                'location': 'Bengaluru, Karnataka',
            },
        )
        if created:
            admin.set_password('Admin@123')
            admin.save()

        customer, created = User.objects.get_or_create(
            username='priya_customer',
            defaults={
                'email': 'priya@herbiz.demo',
                'first_name': 'Priya',
                'last_name': 'Patel',
                'role': User.Role.CUSTOMER,
                'phone': '+91 98200 11223',
                'location': 'Mumbai, Maharashtra',
                'is_demo': True,
            },
        )
        if created:
            customer.set_password('HerBiz@123')
            customer.save()

        entrepreneurs_data = [
            {
                'username': 'ananya_botanicals',
                'email': 'ananya@herbiz.demo',
                'first_name': 'Ananya',
                'last_name': 'Sharma',
                'phone': '+91 98290 44110',
                'location': 'Jaipur, Rajasthan',
                'business_name': 'Aarohi Botanicals',
                'business_category': 'beauty',
                'tagline': 'Small-batch herbal skincare rooted in Rajasthani botanicals.',
                'bio': 'Founded in 2022, Aarohi Botanicals crafts sulphate-free soaps, lip balms, and face oils sourced directly from women farmers.',
                'instagram_handle': '@aarohibotanicals',
                'years_active': 3,
                'is_verified': True,
            },
            {
                'username': 'meera_loom',
                'email': 'meera@herbiz.demo',
                'first_name': 'Meera',
                'last_name': 'Iyer',
                'phone': '+91 98401 55220',
                'location': 'Coimbatore, Tamil Nadu',
                'business_name': 'Loom & Leaf Studio',
                'business_category': 'fashion',
                'tagline': 'Handloom cotton totes, stoles, and slow-fashion essentials.',
                'bio': 'Partnering with 8 local weavers to create zero-waste cotton accessories dyed with natural indigo, turmeric, and marigold.',
                'instagram_handle': '@loomandleaf.in',
                'years_active': 4,
                'is_verified': True,
            },
            {
                'username': 'kavya_clay',
                'email': 'kavya@herbiz.demo',
                'first_name': 'Kavya',
                'last_name': 'Nair',
                'phone': '+91 98470 66330',
                'location': 'Kochi, Kerala',
                'business_name': 'Hearth & Clay',
                'business_category': 'home_decor',
                'tagline': 'Hand-poured soy candles & ceramic tableware for calm homes.',
                'bio': 'Every mug, diffuser, and beeswax-free candle is thrown and poured by hand in our studio overlooking the Kochi backwaters.',
                'instagram_handle': '@hearthandclay.kochi',
                'years_active': 2,
                'is_verified': True,
            },
            {
                'username': 'zoya_kitchen',
                'email': 'zoya@herbiz.demo',
                'first_name': 'Zoya',
                'last_name': 'Khan',
                'phone': '+91 98390 77440',
                'location': 'Lucknow, Uttar Pradesh',
                'business_name': 'Saffron Spoon Kitchen',
                'business_category': 'food',
                'tagline': 'Artisanal pickles, roasted granolas, and heirloom spice blends.',
                'bio': 'Preserving grandmother’s sun-dried pickle recipes and stone-ground masala blends with zero artificial preservatives.',
                'instagram_handle': '@saffronspoon.lko',
                'years_active': 5,
                'is_verified': True,
            },
        ]

        entrepreneurs = {}
        for item in entrepreneurs_data:
            user, u_created = User.objects.get_or_create(
                username=item['username'],
                defaults={
                    'email': item['email'],
                    'first_name': item['first_name'],
                    'last_name': item['last_name'],
                    'role': User.Role.ENTREPRENEUR,
                    'phone': item['phone'],
                    'location': item['location'],
                    'is_demo': True,
                },
            )
            if u_created:
                user.set_password('HerBiz@123')
                user.save()

            EntrepreneurProfile.objects.update_or_create(
                user=user,
                defaults={
                    'business_name': item['business_name'],
                    'business_category': item['business_category'],
                    'tagline': item['tagline'],
                    'bio': item['bio'],
                    'location': item['location'],
                    'instagram_handle': item['instagram_handle'],
                    'whatsapp_number': item['phone'],
                    'years_active': item['years_active'],
                    'is_verified': item['is_verified'],
                },
            )
            entrepreneurs[item['username']] = user

        # 2. Product Categories
        categories_data = [
            ('Organic Beauty', 'Handcrafted skincare, soaps, and natural wellness goods.', 'sparkles'),
            ('Fashion & Textiles', 'Handloom stoles, tote bags, apparel, and natural dyes.', 'shirt'),
            ('Home Decor', 'Ceramic mugs, soy candles, planters, and artisanal accents.', 'home'),
            ('Homemade Food', 'Pickles, spice blends, nut butters, and small-batch treats.', 'utensils'),
            ('Jewellery & Crafts', 'Beaded jewellery, terracotta earrings, and handmade gifts.', 'gem'),
            ('Eco-Friendly', 'Zero-waste kitchen swaps, bamboo goods, and upcycled items.', 'leaf'),
        ]
        categories = {}
        for name, desc, icon in categories_data:
            cat, _ = ProductCategory.objects.get_or_create(
                name=name,
                defaults={'description': desc, 'icon': icon},
            )
            categories[name] = cat

        # 3. Products (12 curated women-owned business products)
        products_data = [
            ('ananya_botanicals', 'Organic Beauty', 'Rose & Saffron Glow Face Oil', Decimal('649.00'), 24, '30ml bottle', True, 142, '#145C46', '#1F7A5C', 'Cold-pressed kumkumadi-inspired oil with Kashmiri saffron strands and wild rosehip for overnight radiance.'),
            ('ananya_botanicals', 'Organic Beauty', 'Neem & Vetiver Artisan Soap Trio', Decimal('499.00'), 18, 'set of 3', False, 98, '#1E5B47', '#2F7D63', 'Cold-processed herbal bars cured for 6 weeks to gently cleanse without stripping natural moisture.'),
            ('ananya_botanicals', 'Organic Beauty', 'Beetroot & Shea Tinted Lip Balm', Decimal('229.00'), 5, 'tin (15g)', False, 76, '#6E3242', '#91465A', 'Subtle rosy tint powered by organic beetroot extract, kokum butter, and sweet almond oil.'),
            ('meera_loom', 'Fashion & Textiles', 'Indigo Block-Print Cotton Tote', Decimal('580.00'), 30, 'piece', True, 165, '#1D4258', '#2C5E7B', 'Sturdy handloom canvas tote with inner zip pocket and hand-carved wooden block prints.'),
            ('meera_loom', 'Fashion & Textiles', 'Marigold Naturally Dyed Stole', Decimal('1150.00'), 12, 'piece', True, 118, '#7A5416', '#A87421', 'Lightweight organic mulmul stole dyed using temple marigold petals and finished with hand tassels.'),
            ('meera_loom', 'Eco-Friendly', 'Reusable Beeswax-Free Food Wraps', Decimal('450.00'), 20, 'pack of 3', False, 64, '#245943', '#367A5D', 'Plant-waxed organic cotton wraps to keep fruits, herbs, and tiffin rotis fresh naturally.'),
            ('kavya_clay', 'Home Decor', 'Cardamom & Sandalwood Soy Candle', Decimal('540.00'), 16, 'jar (200g)', True, 189, '#4D4135', '#705D4B', '40-hour clean burn in a reusable matte ceramic jar with crackling cotton wick.'),
            ('kavya_clay', 'Home Decor', 'Speckled Stoneware Chai Kulhad Set', Decimal('890.00'), 4, 'set of 4', False, 134, '#364F46', '#4E7063', 'Wheel-thrown lead-free ceramic tumblers glazed in calm sage and oatmeal tones.'),
            ('kavya_clay', 'Jewellery & Crafts', 'Hand-Painted Terracotta Jhumkas', Decimal('380.00'), 25, 'pair', False, 87, '#7D412E', '#A65840', 'Feather-light kiln-fired earrings painted in emerald and antique gold motifs.'),
            ('zoya_kitchen', 'Homemade Food', 'Sun-Dried Raw Mango Heirloom Pickle', Decimal('340.00'), 28, 'jar (300g)', True, 152, '#6A4C18', '#916823', 'Cold-pressed mustard oil pickle matured in glass barnis with freshly roasted whole spices.'),
            ('zoya_kitchen', 'Homemade Food', 'Jaggery & Cardamom Almond Granola', Decimal('420.00'), 15, 'pouch (250g)', False, 108, '#4F3C24', '#735735', 'Oven-toasted rolled oats, whole almonds, pumpkin seeds, and desi jaggery with zero refined sugar.'),
            ('zoya_kitchen', 'Homemade Food', 'Royal Garam Masala Blend', Decimal('295.00'), 32, 'tin (100g)', False, 73, '#1A4D3E', '#2A705B', 'Stone-ground small-batch blend of 14 aromatic whole spices packed fresh on order.'),
        ]

        now = timezone.now()
        created_products = []
        for idx, (username, cat_name, name, price, stock, unit, featured, views, bg, accent, desc) in enumerate(products_data):
            prod, p_created = Product.objects.get_or_create(
                seller=entrepreneurs[username],
                name=name,
                defaults={
                    'category': categories[cat_name],
                    'description': desc,
                    'price': price,
                    'stock_quantity': stock,
                    'unit': unit,
                    'is_active': True,
                    'is_featured': featured,
                    'views_count': views,
                },
            )
            if p_created:
                img_file = _make_card_image(name, entrepreneurs[username].entrepreneur_profile.business_name, bg, accent, f'product_{idx + 1}.png')
                prod.image.save(f'product_{idx + 1}.png', img_file, save=False)
                # Spread listing timestamps over the past 5 months for authentic chart timelines
                prod.save()
                Product.objects.filter(pk=prod.pk).update(created_at=now - timedelta(days=idx * 12 + 4))
            created_products.append(prod)

        # 4. Enquiries (real DB rows spread across months)
        if not ProductEnquiry.objects.exists():
            sample_enquiries = [
                (created_products[0], customer, 'Priya Patel', 'priya@herbiz.demo', 2, 'Is this face oil suitable for sensitive combination skin?', 'responded', 'Yes Priya! It is formulated without essential oils and suits combination skin well.', 8),
                (created_products[0], None, 'Sneha Verma', 'sneha.v@example.com', 5, 'Looking for 5 bottles as bridesmaid gift favours next month.', 'new', '', 2),
                (created_products[1], customer, 'Priya Patel', 'priya@herbiz.demo', 1, 'Can I request a custom gift wrap note?', 'responded', 'Of course! Add your note after confirming quantity.', 24),
                (created_products[0], None, 'Ritu Menon', 'ritu.m@example.com', 3, 'Do you offer pan-India shipping to Pune?', 'closed', 'Order completed and shipped via Speed Post.', 48),
                (created_products[1], None, 'Neha Gupta', 'neha.g@example.com', 10, 'Interested in wholesale rates for our eco boutique.', 'responded', 'Shared our bulk rate sheet over email.', 72),
                (created_products[2], None, 'Aisha Rao', 'aisha.r@example.com', 4, 'When will beetroot lip balm restock?', 'new', '', 110),
                (created_products[3], customer, 'Priya Patel', 'priya@herbiz.demo', 3, 'Can you print our college club logo on 20 totes?', 'new', '', 5),
                (created_products[6], None, 'Divya Nair', 'divya.n@example.com', 12, 'Need festive corporate hampers with soy candles.', 'responded', 'We can prepare 12 custom boxes in 7 days.', 15),
                (created_products[9], None, 'Radhika Joshi', 'radhika.j@example.com', 2, 'Is the mango pickle medium spicy or extra hot?', 'new', '', 3),
            ]
            for prod, buyer, name, email, qty, msg, st, reply, days_ago in sample_enquiries:
                enq = ProductEnquiry.objects.create(
                    product=prod,
                    buyer=buyer,
                    name=name,
                    email=email,
                    phone='+91 98000 00000',
                    quantity=qty,
                    message=msg,
                    status=st,
                    seller_reply=reply,
                )
                ProductEnquiry.objects.filter(pk=enq.pk).update(created_at=now - timedelta(days=days_ago))

        # 5. Business Resources (includes ALL 4 mandatory official government URLs)
        resources_data = [
            {
                'title': 'Startup India Portal',
                'category': 'government_scheme',
                'organization': 'DPIIT, Government of India',
                'url': 'https://www.startupindia.gov.in/',
                'eligibility': 'Registered startups, early-stage founders & women-led ventures',
                'description': 'Access startup recognition, tax exemptions, funding schemes, mentorship, and learning modules curated for Indian entrepreneurs.',
                'is_featured': True,
            },
            {
                'title': 'Udyam MSME Registration',
                'category': 'government_scheme',
                'organization': 'Ministry of MSME, India',
                'url': 'https://www.udyamregistration.gov.in/',
                'eligibility': 'Micro, small & medium businesses in manufacturing or services',
                'description': 'Official zero-fee portal to register your business as an MSME and unlock priority lending, subsidies, and government tender benefits.',
                'is_featured': True,
            },
            {
                'title': 'Skill India Digital Hub',
                'category': 'training',
                'organization': 'Ministry of Skill Development & Entrepreneurship',
                'url': 'https://www.skillindiadigital.gov.in/',
                'eligibility': 'Open to all aspiring and practicing entrepreneurs',
                'description': 'Discover free certified online courses covering digital marketing, tailoring, food processing, bookkeeping, and business readiness.',
                'is_featured': True,
            },
            {
                'title': 'myScheme — National Scheme Discovery',
                'category': 'government_scheme',
                'organization': 'Digital India / Government of India',
                'url': 'https://www.myscheme.gov.in/',
                'eligibility': 'Indian citizens & women business owners across states',
                'description': 'Search and check eligibility for central and state welfare schemes, MUDRA loans, Mahila grants, and entrepreneurship subsidies.',
                'is_featured': True,
            },
            {
                'title': 'Pricing & Profit Margin Basics Guide',
                'category': 'financial_literacy',
                'organization': 'HERBIZ Learning Desk',
                'url': 'https://www.startupindia.gov.in/content/sih/en/reources/online-courses.html',
                'eligibility': 'New product makers & home-based businesses',
                'description': 'Learn how to separate raw material, packaging, shipping, and labour costs before setting profitable retail and wholesale prices.',
                'is_featured': False,
            },
            {
                'title': 'Instagram & WhatsApp Catalog Playbook',
                'category': 'marketing',
                'organization': 'HERBIZ Growth Library',
                'url': 'https://www.skillindiadigital.gov.in/',
                'eligibility': 'Small-batch sellers looking to grow organic enquiries',
                'description': 'Practical checklists for taking natural-light product photos with a smartphone and converting WhatsApp chats into repeat orders.',
                'is_featured': False,
            },
            {
                'title': 'Women Entrepreneurship Mentorship & Guidance',
                'category': 'guidance',
                'organization': 'Startup India Women Entrepreneurship',
                'url': 'https://www.startupindia.gov.in/content/sih/en/women_entrepreneurs.html',
                'eligibility': 'Women founders at ideation, launch, or growth stage',
                'description': 'Explore curated incubators, peer communities, and mentorship networks designed specifically for women-led businesses in India.',
                'is_featured': False,
            },
            {
                'title': 'Business Learning & Digital Readiness Hub',
                'category': 'learning',
                'organization': 'Skill India Digital',
                'url': 'https://www.skillindiadigital.gov.in/',
                'eligibility': 'Entrepreneurs building online catalogs & customer communication',
                'description': 'Step-by-step modules on inventory tracking, customer service etiquette, digital payments, and packaging compliance.',
                'is_featured': False,
            },
        ]
        for res in resources_data:
            BusinessResource.objects.update_or_create(title=res['title'], defaults=res)

        # 6. Community Connection Requests
        ConnectionRequest.objects.get_or_create(
            sender=entrepreneurs['ananya_botanicals'],
            receiver=entrepreneurs['kavya_clay'],
            defaults={'message': 'Hi Kavya! Would love to collaborate on a botanical self-care gift box.', 'status': 'accepted'},
        )
        ConnectionRequest.objects.get_or_create(
            sender=entrepreneurs['meera_loom'],
            receiver=entrepreneurs['ananya_botanicals'],
            defaults={'message': 'Love your herbal soaps! Let us connect for festive hamper collaborations.', 'status': 'pending'},
        )
        ConnectionRequest.objects.get_or_create(
            sender=entrepreneurs['zoya_kitchen'],
            receiver=entrepreneurs['meera_loom'],
            defaults={'message': 'Hi Meera, interested in custom cotton gift pouches for our spice tins.', 'status': 'accepted'},
        )

        # 7. Green Exchange Reusable Materials
        materials_data = [
            ('meera_loom', 'Assorted Organic Cotton Fabric Scraps', 'fabric', Decimal('12.50'), 'kg', 'new', 'free', Decimal('0.00'), 'Coimbatore, Tamil Nadu', 'Clean handloom offcuts (20cm–45cm) in indigo, cream, and terracotta — ideal for scrunchies, patchwork totes, or potli bags.', '#1D4258', '#2C5E7B'),
            ('kavya_clay', 'Unused Corrugated Kraft Shipping Boxes', 'packaging', Decimal('60.00'), 'pieces', 'new', 'nominal', Decimal('350.00'), 'Kochi, Kerala', 'Sturdy 6x6x4 inch 3-ply brown mailers left over after a packaging size upgrade. Great for candles, jars, or soaps.', '#6A4C18', '#916823'),
            ('zoya_kitchen', 'Sanitised 200ml Glass Spice Jars', 'glass', Decimal('35.00'), 'jars', 'like_new', 'exchange', Decimal('0.00'), 'Lucknow, Uttar Pradesh', 'Surplus airtight glass jars with brushed gold lids. Open to swapping for kraft paper bags or cotton ribbon.', '#145C46', '#1F7A5C'),
            ('ananya_botanicals', 'Dried Rose & Marigold Petal Trim', 'organic', Decimal('4.00'), 'kg', 'good', 'free', Decimal('0.00'), 'Jaipur, Rajasthan', 'Fragrant cosmetic-grade petal trimmings perfect for handmade paper, natural dyeing, or potpourri sachets.', '#6E3242', '#91465A'),
        ]
        created_materials = []
        for idx, (username, title, cat, qty, unit, cond, ptype, price, loc, desc, bg, accent) in enumerate(materials_data):
            mat, m_created = MaterialListing.objects.get_or_create(
                owner=entrepreneurs[username],
                title=title,
                defaults={
                    'category': cat,
                    'quantity': qty,
                    'unit': unit,
                    'condition': cond,
                    'price_type': ptype,
                    'price': price,
                    'location': loc,
                    'description': desc,
                    'status': 'available',
                },
            )
            if m_created:
                img_file = _make_card_image(title, f'{qty} {unit} • {ptype.title()}', bg, accent, f'material_{idx + 1}.png')
                mat.image.save(f'material_{idx + 1}.png', img_file, save=False)
                mat.save()
            created_materials.append(mat)

        if created_materials:
            MaterialInterest.objects.get_or_create(
                material=created_materials[0],
                interested_user=entrepreneurs['ananya_botanicals'],
                defaults={
                    'quantity_needed': '3 kg',
                    'message': 'Would love 3 kg of cream and indigo scraps for wrapping our soap gift sets!',
                    'status': 'pending',
                },
            )

        self.stdout.write(self.style.SUCCESS('HERBIZ demo data seeded successfully!'))
        self.stdout.write('Demo credentials:')
        self.stdout.write('  Entrepreneur: ananya@herbiz.demo / HerBiz@123')
        self.stdout.write('  Entrepreneur: meera@herbiz.demo  / HerBiz@123')
        self.stdout.write('  Customer:     priya@herbiz.demo  / HerBiz@123')
        self.stdout.write('  Admin:        admin@herbiz.demo  / Admin@123')
