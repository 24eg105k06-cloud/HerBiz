"""
Rule-based Business Doctor recommendation engine for HERBIZ.
Clearly transparent: does NOT claim to be AI when using rule-based analysis.
"""

CHALLENGE_LIBRARY = {
    'low_sales': {
        'id': 'low_sales',
        'title': 'Low Sales',
        'summary': 'Revenue or order volume is below target despite having products ready.',
        'root_causes': [
            'Unclear value proposition or pricing mismatch for your target audience',
            'Limited visibility on search, social media, and local community channels',
            'Friction in the buying or enquiry process (missing photos, prices, or reply delays)',
            'Weak trust signals such as few customer testimonials or behind-the-scenes stories',
        ],
        'action_plan': [
            {
                'step': 1,
                'title': 'Audit Product Listings & Trust Signals',
                'timeframe': 'This Week',
                'details': 'Refresh your top 3 listings with clear natural-light photos, exact dimensions/quantities, transparent pricing, and a short craft story.',
            },
            {
                'step': 2,
                'title': 'Launch a Focused Bundle Offer',
                'timeframe': 'Days 4–10',
                'details': 'Pair a slower-moving item with your bestseller at a 10–15% bundle advantage to increase average order value without cutting core margins.',
            },
            {
                'step': 3,
                'title': 'Convert Enquiries Faster',
                'timeframe': 'Ongoing',
                'details': 'Reply to HERBIZ Marketplace and WhatsApp enquiries within 2 hours using saved response templates with shipping timelines.',
            },
            {
                'step': 4,
                'title': 'Activate Past Buyers & Referrals',
                'timeframe': 'Weeks 2–4',
                'details': 'Message your previous 15 customers thanking them and offering a ₹100 referral credit for every friend they introduce.',
            },
        ],
        'kpis': [
            'Enquiry-to-order conversion rate (%)',
            'Average order value (₹)',
            'Response time to buyer messages (hours)',
            'Weekly repeat/referral orders',
        ],
        'recommended_tools': [
            {'label': 'Profit Calculator', 'route': '/profit-calculator'},
            {'label': 'Marketing Assistant', 'route': '/marketing'},
            {'label': 'Digital Marketplace', 'route': '/marketplace'},
        ],
    },
    'poor_marketing': {
        'id': 'poor_marketing',
        'title': 'Poor Marketing',
        'summary': 'Great products exist, but few potential customers know about or remember your brand.',
        'root_causes': [
            'Inconsistent posting schedule or posting only product price cards',
            'No clear brand hook explaining what makes your women-owned business special',
            'Missing local SEO, hashtags, or WhatsApp catalog sharing',
            'Not collaborating with complementary small businesses for shared reach',
        ],
        'action_plan': [
            {
                'step': 1,
                'title': 'Build a 3-Pillar Content Rhythm',
                'timeframe': 'This Week',
                'details': 'Rotate 3 post types weekly: (1) Process/Behind-the-scenes Reel, (2) Customer story or review, (3) Clear product offer with CTA.',
            },
            {
                'step': 2,
                'title': 'Use Structured Hashtags & Captions',
                'timeframe': 'Ongoing',
                'details': 'Combine 3 local tags (e.g., #JaipurHandmade), 4 niche tags, and 3 broad community tags (#WomenEntrepreneursIndia). Use the HERBIZ Marketing Assistant to draft variations.',
            },
            {
                'step': 3,
                'title': 'Partner via HER Community',
                'timeframe': 'Weeks 2–3',
                'details': 'Connect with 2 complementary entrepreneurs (e.g., candle maker + gift hamper curator) for a joint giveaway or festival hamper.',
            },
            {
                'step': 4,
                'title': 'Turn WhatsApp Status into a Daily Storefront',
                'timeframe': 'Daily (5 mins)',
                'details': 'Share one short update every morning—new stock, packing orders, or customer feedback—to stay top-of-mind with warm contacts.',
            },
        ],
        'kpis': [
            'Weekly profile visits & marketplace views',
            'Enquiries generated per campaign/post',
            'Engagement rate (saves + shares + replies)',
            'New followers or WhatsApp catalog clicks',
        ],
        'recommended_tools': [
            {'label': 'Marketing Assistant', 'route': '/marketing'},
            {'label': 'HER Community', 'route': '/community'},
            {'label': 'Resource Hub', 'route': '/resources'},
        ],
    },
    'high_production_costs': {
        'id': 'high_production_costs',
        'title': 'High Production Costs',
        'summary': 'Raw materials, packaging, or delivery eat into your profit margin.',
        'root_causes': [
            'Buying raw materials or boxes in very small retail quantities',
            'High packaging wastage or over-engineered shipping boxes',
            'Under-tracked hidden costs (electricity, tape, labels, failed deliveries)',
            'No cooperative sourcing or material reuse network',
        ],
        'action_plan': [
            {
                'step': 1,
                'title': 'Itemise Every Unit Cost',
                'timeframe': 'Today',
                'details': 'Run your top products through the HERBIZ Profit Calculator including packaging, labels, and delivery so you know your exact net margin.',
            },
            {
                'step': 2,
                'title': 'Source Surplus Supplies on Green Exchange',
                'timeframe': 'This Week',
                'details': 'Check HERBIZ Green Exchange for free or nominal-cost fabric scraps, kraft boxes, and glass jars listed by fellow entrepreneurs.',
            },
            {
                'step': 3,
                'title': 'Pool Bulk Orders with Local Peers',
                'timeframe': 'Weeks 2–4',
                'details': 'Connect with 2–3 nearby entrepreneurs to co-purchase packaging or raw inputs at wholesale tier discounts (often 15–30% cheaper).',
            },
            {
                'step': 4,
                'title': 'Explore MSME Support & Subsidies',
                'timeframe': 'This Month',
                'details': 'Register on Udyam and check government schemes in the Resource Hub for working capital, equipment grants, and cluster subsidies.',
            },
        ],
        'kpis': [
            'Unit production cost (₹)',
            'Packaging cost as % of selling price',
            'Net profit margin (%)',
            'Monthly material savings from reuse/bulk buying',
        ],
        'recommended_tools': [
            {'label': 'Profit Calculator', 'route': '/profit-calculator'},
            {'label': 'Green Exchange', 'route': '/green-exchange'},
            {'label': 'Resource Hub', 'route': '/resources'},
        ],
    },
    'unsold_stock': {
        'id': 'unsold_stock',
        'title': 'Unsold Stock',
        'summary': 'Inventory is sitting idle, locking up cash and storage space.',
        'root_causes': [
            'Producing ahead of validated demand instead of small batch / pre-order runs',
            'Seasonal items missing timely promotional clearance windows',
            'Weak presentation or missing gift-occasion framing',
            'No channel to recover value from leftover materials',
        ],
        'action_plan': [
            {
                'step': 1,
                'title': 'Run a 48-Hour Flash Clearance / Mystery Box',
                'timeframe': 'This Week',
                'details': 'Create curated "Surprise Saver Boxes" at cost + 10% to free up cash quickly without visibly devaluing your flagship products.',
            },
            {
                'step': 2,
                'title': 'Reposition for Upcoming Occasions',
                'timeframe': 'Days 3–7',
                'details': 'Reframe slow items as corporate gifting, festive return favours, or add-on minis with updated captions and photography.',
            },
            {
                'step': 3,
                'title': 'Switch Future Runs to Pre-Order Batches',
                'timeframe': 'Next Cycle',
                'details': 'Test new colours/flavours with 5–10 pre-orders before committing raw materials to large inventory.',
            },
            {
                'step': 4,
                'title': 'Upcycle or List Surplus Inputs',
                'timeframe': 'Ongoing',
                'details': 'List unusable raw material surpluses on Green Exchange to swap for inputs you actively need.',
            },
        ],
        'kpis': [
            'Stock turnover days',
            'Cash recovered from slow-moving stock (₹)',
            'Pre-order share of new launches (%)',
            'Inventory holding cost reduction',
        ],
        'recommended_tools': [
            {'label': 'Marketing Assistant', 'route': '/marketing'},
            {'label': 'Green Exchange', 'route': '/green-exchange'},
            {'label': 'Profit Calculator', 'route': '/profit-calculator'},
        ],
    },
    'low_customer_engagement': {
        'id': 'low_customer_engagement',
        'title': 'Low Customer Engagement',
        'summary': 'People view your brand or posts, but rarely comment, enquire, or return.',
        'root_causes': [
            'One-way broadcast content that never asks questions or invites participation',
            'No post-purchase follow-up or care instructions',
            'Lack of personal founder storytelling',
            'Slow or generic responses to enquiries',
        ],
        'action_plan': [
            {
                'step': 1,
                'title': 'Show the Maker Behind the Brand',
                'timeframe': 'This Week',
                'details': 'Record a 30-second video introducing yourself, your workspace, and why you started. Customers connect deeply with women founders’ stories.',
            },
            {
                'step': 2,
                'title': 'Run Interactive Polls & Co-Creation',
                'timeframe': 'Weekly',
                'details': 'Ask buyers to vote on your next colour, scent, spice level, or packaging ribbon. People buy what they helped choose.',
            },
            {
                'step': 3,
                'title': 'Send a Personalised Thank-You Follow-Up',
                'timeframe': 'Post-Delivery',
                'details': 'Three days after delivery, send a short check-in message with care tips and kindly invite a photo review or tag.',
            },
            {
                'step': 4,
                'title': 'Reward Loyal Community Members',
                'timeframe': 'Monthly',
                'details': 'Offer early access to limited batches or a handwritten thank-you card inside every 2nd order.',
            },
        ],
        'kpis': [
            'Comment/DM/enquiry response rate',
            'Repeat customer percentage (%)',
            'User-generated photos/reviews per month',
            'Average reply time to customer questions',
        ],
        'recommended_tools': [
            {'label': 'Marketing Assistant', 'route': '/marketing'},
            {'label': 'HER Community', 'route': '/community'},
            {'label': 'Digital Marketplace', 'route': '/marketplace'},
        ],
    },
}


def diagnose_business(challenge_id, business_stage='', monthly_budget='', category='', notes=''):
    """Generate tailored rule-based recommendations based on challenge + optional context."""
    base = CHALLENGE_LIBRARY[challenge_id]
    custom_tips = []

    stage = (business_stage or '').lower()
    if stage == 'starting':
        custom_tips.append(
            'Since you are in the starting stage, keep fixed overhead minimal and validate each product with 5–10 real customer enquiries before scaling stock.'
        )
    elif stage == 'growing':
        custom_tips.append(
            'At the growing stage, document your repeatable workflows (packing, reply templates, supplier rates) so order spikes do not delay deliveries.'
        )
    elif stage == 'established':
        custom_tips.append(
            'As an established business, focus on higher-margin signature bundles, B2B/bulk gifting orders, and customer retention programs.'
        )

    budget = (monthly_budget or '').lower()
    if budget == 'zero':
        custom_tips.append(
            'Zero-budget priority: focus on organic WhatsApp Status, Instagram Reels, peer collaborations on HER Community, and free/swap supplies on Green Exchange.'
        )
    elif budget == 'low':
        custom_tips.append(
            'With a modest budget, invest first in better natural-light product photography props and branded thank-you insert cards rather than broad paid ads.'
        )
    elif budget == 'medium':
        custom_tips.append(
            'Consider testing small geo-targeted local campaigns on your top-converting listing only after verifying unit margins in the Profit Calculator.'
        )

    if category:
        custom_tips.append(
            f'Category tip ({category}): highlight origin, quality craftsmanship, and real use-case photos to stand out among competing listings.'
        )

    if notes and len(notes.strip()) > 3:
        custom_tips.append(
            f'Regarding your note ("{notes.strip()[:120]}"): track one measurable experiment for the next 14 days and compare enquiries before and after.'
        )

    return {
        'challenge_id': base['id'],
        'title': base['title'],
        'summary': base['summary'],
        'engine': 'rule-based',
        'engine_label': 'Python Rule-Based Recommendation Engine (not AI)',
        'root_causes': base['root_causes'],
        'action_plan': base['action_plan'],
        'custom_tips': custom_tips,
        'kpis': base['kpis'],
        'recommended_tools': base['recommended_tools'],
    }
