"""
Marketing Assistant template engine for HERBIZ.
Supports optional server-side AI extension when AI_API_KEY is configured;
falls back transparently to structured Python templates (never pretending to be AI).
"""
import re


def _slug_tag(text):
    cleaned = re.sub(r'[^a-zA-Z0-9]+', '', text or '')
    return cleaned[:24]


def generate_marketing_kit(product_name, category='', target_audience='', key_features='', price='', tone='warm'):
    name = (product_name or 'Handcrafted Creation').strip()
    cat = (category or 'handmade').strip().title()
    audience = (target_audience or 'thoughtful everyday shoppers').strip()
    features_list = [f.strip() for f in (key_features or '').split(',') if f.strip()]
    if not features_list:
        features_list = ['handcrafted in small batches', 'quality-checked by the founder', 'thoughtfully packaged']
    price_str = f"₹{price}" if str(price).strip() else ''

    tone = (tone or 'warm').lower()
    opener_map = {
        'warm': f'Made with care and passion — meet our {name}.',
        'bold': f'Stand out effortlessly with {name}.',
        'minimalist': f'Simple. Intentional. {name}.',
        'festive': f'Celebrate every special moment with {name}.',
    }
    opener = opener_map.get(tone, opener_map['warm'])

    bullet_text = '\n'.join(f'• {feat[0].upper() + feat[1:]}' for feat in features_list[:5])
    price_line = f' Priced at {price_str}.' if price_str else ''

    descriptions = [
        {
            'label': 'Marketplace Listing Description',
            'text': (
                f"{opener} Designed especially for {audience}, this {cat.lower()} creation brings together "
                f"authenticity, durability, and everyday charm.\n\nHighlights:\n{bullet_text}\n\n"
                f"Proudly crafted by a woman-owned business on HERBIZ.{price_line} "
                f"Message us directly through the marketplace for custom orders or bulk gifting enquiries."
            ),
        },
        {
            'label': 'Short Catalog Summary',
            'text': (
                f"{name} — {', '.join(features_list[:3])}. "
                f"Ideal for {audience}.{price_line} Handcrafted in small batches."
            ),
        },
    ]

    instagram_captions = [
        {
            'style': 'Storytelling Reel / Post',
            'text': (
                f"{opener}\n\nEvery {name} carries hours of attention to detail so that {audience} receive "
                f"something truly special — {features_list[0]}"
                f"{' and ' + features_list[1] if len(features_list) > 1 else ''}.\n\n"
                f"{'Available now at ' + price_str + '. ' if price_str else ''}"
                f"DM us or tap the HERBIZ Marketplace link in bio to enquire today!"
            ),
        },
        {
            'style': 'Quick Product Spotlight',
            'text': (
                f"Why our customers love {name}:\n"
                + '\n'.join(f'✓ {f.capitalize()}' for f in features_list[:3])
                + f"\n\nPerfect for {audience}. "
                + (f"Only {price_str} | " if price_str else '')
                + "Limited small-batch stock — comment 'INFO' to order!"
            ),
        },
        {
            'style': 'Founder Behind-the-Scenes',
            'text': (
                f"From idea to doorstep — here is a closer look at how we craft {name}. "
                f"Supporting women-owned businesses means every order directly fuels independent creativity "
                f"and sustainable local craft. Thank you for cheering us on!"
            ),
        },
    ]

    promotional_messages = [
        {
            'channel': 'WhatsApp Broadcast',
            'text': (
                f"Hi there! Fresh small-batch stock of *{name}* is now available"
                f"{' at just ' + price_str if price_str else ''}! "
                f"Made especially for {audience} ({', '.join(features_list[:2])}). "
                f"Reply *YES* to reserve yours or ask for photos & bulk gifting rates."
            ),
        },
        {
            'channel': 'SMS / Short Offer',
            'text': (
                f"HERBIZ Pick: {name}{' @ ' + price_str if price_str else ''}. "
                f"{features_list[0].capitalize()}. Limited batch! Reply to enquire or order directly."
            ),
        },
        {
            'channel': 'Customer Follow-Up',
            'text': (
                f"Hello! Thank you so much for exploring {name}. "
                f"If you'd like colour/size options, gift wrapping, or a quote for multiple pieces, "
                f"I'm happy to help right here!"
            ),
        },
    ]

    name_tag = _slug_tag(name)
    cat_tag = _slug_tag(cat)
    base_tags = [
        f'#{name_tag}' if name_tag else '#Handcrafted',
        f'#{cat_tag}' if cat_tag else '#SmallBusiness',
        '#WomenEntrepreneursIndia',
        '#HerBizMarketplace',
        '#SupportWomenOwned',
        '#ShopSmallIndia',
        '#VocalForLocal',
        '#HandmadeWithLove',
        '#SmallBatchCraft',
        '#DirectFromMaker',
        '#GiftIdeasIndia',
        '#EcoConsciousLiving',
    ]
    # Deduplicate while preserving order
    hashtags = list(dict.fromkeys(base_tags))

    campaign_ideas = [
        {
            'title': '30-Second Making-Of Reel',
            'details': f'Film a quick natural-light clip showing the texture, packaging, and final reveal of {name}. End with a price overlay and enquiry CTA.',
        },
        {
            'title': 'Gift Bundle Collaboration',
            'details': f'Pair {name} with a complementary product from another entrepreneur in HER Community for a weekend curated hamper.',
        },
        {
            'title': 'Early-Bird Pre-Order Drop',
            'details': f'Open 10 pre-order slots on WhatsApp Status 48 hours before public launch to build urgency and avoid unsold stock.',
        },
        {
            'title': 'Customer Photo Feature',
            'details': f'Offer a ₹50 thank-you credit or free mini add-on to the next 5 buyers who share a photo of {name} in real use.',
        },
    ]

    return {
        'mode': 'template-engine',
        'mode_label': 'Structured Python Template Engine (configure AI_API_KEY in backend .env for optional AI)',
        'product_name': name,
        'tone': tone,
        'descriptions': descriptions,
        'instagram_captions': instagram_captions,
        'promotional_messages': promotional_messages,
        'hashtags': hashtags,
        'campaign_ideas': campaign_ideas,
    }
