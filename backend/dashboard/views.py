from collections import defaultdict
from datetime import timedelta
from django.contrib.auth import get_user_model
from django.db.models import Count, Q, Sum
from django.utils import timezone
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import EntrepreneurProfile
from community.models import ConnectionRequest
from green_exchange.models import MaterialInterest, MaterialListing
from marketplace.models import Product, ProductEnquiry
from marketplace.serializers import ProductEnquirySerializer, ProductSerializer
from resources.models import BusinessResource

User = get_user_model()


class PlatformStatsView(APIView):
    """Public aggregate counts for the HERBIZ home page."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        return Response({
            'entrepreneurs_count': EntrepreneurProfile.objects.count(),
            'products_count': Product.objects.filter(is_active=True).count(),
            'resources_count': BusinessResource.objects.count(),
            'materials_count': MaterialListing.objects.filter(status='available').count(),
            'enquiries_count': ProductEnquiry.objects.count(),
        })


class DashboardSummaryView(APIView):
    """Role-aware dashboard summary built directly from live database records."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        now = timezone.now()
        six_months_ago = (now - timedelta(days=180)).replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        # Build chronological month buckets (last 6 months)
        month_labels = []
        cursor = six_months_ago
        for _ in range(7):
            key = cursor.strftime('%Y-%m')
            if key <= now.strftime('%Y-%m'):
                month_labels.append((key, cursor.strftime('%b %Y')))
            # Advance to next month safely
            if cursor.month == 12:
                cursor = cursor.replace(year=cursor.year + 1, month=1)
            else:
                cursor = cursor.replace(month=cursor.month + 1)
        month_labels = month_labels[-6:]

        if user.is_entrepreneur:
            products_qs = Product.objects.filter(seller=user).select_related('category').annotate(
                enquiries_count=Count('enquiries')
            )
            enquiries_qs = ProductEnquiry.objects.filter(product__seller=user).select_related(
                'product', 'product__seller', 'product__seller__entrepreneur_profile', 'buyer'
            )

            total_products = products_qs.count()
            active_products = products_qs.filter(is_active=True).count()
            low_stock_products = products_qs.filter(is_active=True, stock_quantity__lte=5).count()
            total_views = products_qs.aggregate(total=Sum('views_count'))['total'] or 0
            total_enquiries = enquiries_qs.count()
            new_enquiries = enquiries_qs.filter(status='new').count()
            responded_enquiries = enquiries_qs.filter(status='responded').count()

            # Real monthly activity from enquiry and listing timestamps
            # Grouped in Python so MySQL/MariaDB servers without timezone tables work cleanly
            enq_by_month = defaultdict(int)
            for dt in enquiries_qs.filter(created_at__gte=six_months_ago).values_list('created_at', flat=True):
                if dt:
                    enq_by_month[timezone.localtime(dt).strftime('%Y-%m')] += 1

            prod_by_month = defaultdict(int)
            for dt in products_qs.filter(created_at__gte=six_months_ago).values_list('created_at', flat=True):
                if dt:
                    prod_by_month[timezone.localtime(dt).strftime('%Y-%m')] += 1

            monthly_activity = [
                {
                    'month': label,
                    'enquiries': enq_by_month.get(key, 0),
                    'listings': prod_by_month.get(key, 0),
                }
                for key, label in month_labels
            ]

            # Product performance chart data
            product_performance = [
                {
                    'name': p.name[:22] + ('…' if len(p.name) > 22 else ''),
                    'views': p.views_count,
                    'enquiries': p.enquiries_count,
                    'price': float(p.price),
                }
                for p in products_qs.order_by('-views_count', '-enquiries_count')[:6]
            ]

            # Category breakdown
            category_breakdown = [
                {
                    'category': row['category__name'] or 'Uncategorized',
                    'count': row['count'],
                }
                for row in products_qs.values('category__name').annotate(count=Count('id')).order_by('-count')
            ]

            # Enquiry status breakdown
            enquiry_status = [
                {'status': 'New', 'count': new_enquiries},
                {'status': 'Responded', 'count': responded_enquiries},
                {'status': 'Closed', 'count': enquiries_qs.filter(status='closed').count()},
            ]

            accepted_connections = ConnectionRequest.objects.filter(
                Q(sender=user) | Q(receiver=user),
                status='accepted',
            ).count()
            pending_connections = ConnectionRequest.objects.filter(
                receiver=user,
                status='pending',
            ).count()

            my_materials = MaterialListing.objects.filter(owner=user).count()
            material_interests_received = MaterialInterest.objects.filter(
                material__owner=user, status='pending'
            ).count()

            return Response({
                'role': 'entrepreneur',
                'data_source': 'database',
                'is_demo_account': user.is_demo,
                'sales_tracking_note': (
                    'HERBIZ tracks enquiries, views, and stock activity from the database. '
                    'Direct online checkout sales are not yet connected, so no fabricated sales figures are shown.'
                ),
                'metrics': {
                    'total_products': total_products,
                    'active_products': active_products,
                    'low_stock_products': low_stock_products,
                    'total_views': total_views,
                    'total_enquiries': total_enquiries,
                    'new_enquiries': new_enquiries,
                    'responded_enquiries': responded_enquiries,
                    'accepted_connections': accepted_connections,
                    'pending_connections': pending_connections,
                    'my_materials': my_materials,
                    'material_interests_received': material_interests_received,
                },
                'monthly_activity': monthly_activity,
                'product_performance': product_performance,
                'category_breakdown': category_breakdown,
                'enquiry_status': enquiry_status,
                'recent_listings': ProductSerializer(
                    products_qs.order_by('-created_at')[:5],
                    many=True,
                    context={'request': request},
                ).data,
                'recent_enquiries': ProductEnquirySerializer(
                    enquiries_qs.order_by('-created_at')[:5],
                    many=True,
                    context={'request': request},
                ).data,
            })

        if user.is_admin_role:
            return Response({
                'role': 'admin',
                'data_source': 'database',
                'is_demo_account': user.is_demo,
                'metrics': {
                    'total_users': User.objects.count(),
                    'entrepreneurs_count': User.objects.filter(role='entrepreneur').count(),
                    'customers_count': User.objects.filter(role='customer').count(),
                    'total_products': Product.objects.count(),
                    'active_products': Product.objects.filter(is_active=True).count(),
                    'total_enquiries': ProductEnquiry.objects.count(),
                    'total_resources': BusinessResource.objects.count(),
                    'total_materials': MaterialListing.objects.count(),
                    'total_connections': ConnectionRequest.objects.filter(status='accepted').count(),
                },
                'recent_listings': ProductSerializer(
                    Product.objects.select_related('seller', 'seller__entrepreneur_profile', 'category')
                    .annotate(enquiries_count=Count('enquiries'))
                    .order_by('-created_at')[:5],
                    many=True,
                    context={'request': request},
                ).data,
                'recent_enquiries': ProductEnquirySerializer(
                    ProductEnquiry.objects.select_related(
                        'product', 'product__seller', 'product__seller__entrepreneur_profile', 'buyer'
                    ).order_by('-created_at')[:5],
                    many=True,
                    context={'request': request},
                ).data,
            })

        # Customer dashboard
        sent_enquiries = ProductEnquiry.objects.filter(buyer=user).select_related(
            'product', 'product__seller', 'product__seller__entrepreneur_profile'
        )
        sent_interests = MaterialInterest.objects.filter(interested_user=user).count()
        featured_products = (
            Product.objects.filter(is_active=True)
            .select_related('seller', 'seller__entrepreneur_profile', 'category')
            .annotate(enquiries_count=Count('enquiries'))
            .order_by('-is_featured', '-views_count')[:6]
        )
        return Response({
            'role': 'customer',
            'data_source': 'database',
            'is_demo_account': user.is_demo,
            'metrics': {
                'sent_enquiries': sent_enquiries.count(),
                'new_enquiries': sent_enquiries.filter(status='new').count(),
                'responded_enquiries': sent_enquiries.filter(status='responded').count(),
                'material_interests': sent_interests,
                'available_products': Product.objects.filter(is_active=True).count(),
                'verified_entrepreneurs': EntrepreneurProfile.objects.count(),
            },
            'recent_enquiries': ProductEnquirySerializer(
                sent_enquiries.order_by('-created_at')[:6],
                many=True,
                context={'request': request},
            ).data,
            'featured_products': ProductSerializer(
                featured_products,
                many=True,
                context={'request': request},
            ).data,
        })
