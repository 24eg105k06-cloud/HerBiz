from django.db.models import Count, F, Q
from rest_framework import generics, permissions, status, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response

from accounts.permissions import IsAdminRoleOrReadOnly, IsEntrepreneurOrAdmin, IsOwnerOrAdmin
from .models import Product, ProductCategory, ProductEnquiry
from .serializers import (
    ProductCategorySerializer,
    ProductEnquirySerializer,
    ProductSerializer,
)


class ProductCategoryViewSet(viewsets.ModelViewSet):
    serializer_class = ProductCategorySerializer
    permission_classes = [IsAdminRoleOrReadOnly]
    pagination_class = None

    def get_queryset(self):
        return ProductCategory.objects.annotate(
            products_count=Count('products', filter=Q(products__is_active=True))
        ).order_by('name')


class ProductViewSet(viewsets.ModelViewSet):
    serializer_class = ProductSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    owner_field = 'seller'

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        if self.action == 'create':
            return [IsEntrepreneurOrAdmin()]
        return [permissions.IsAuthenticated(), IsOwnerOrAdmin()]

    def get_queryset(self):
        qs = (
            Product.objects.select_related('seller', 'seller__entrepreneur_profile', 'category')
            .annotate(enquiries_count=Count('enquiries'))
        )
        params = self.request.query_params
        mine = params.get('mine', '').lower() == 'true'

        if mine:
            if not self.request.user.is_authenticated:
                return qs.none()
            qs = qs.filter(seller=self.request.user)
        elif self.action == 'list':
            include_inactive = (
                params.get('include_inactive', '').lower() == 'true'
                and self.request.user.is_authenticated
                and self.request.user.is_admin_role
            )
            if not include_inactive:
                qs = qs.filter(is_active=True)

        search = params.get('search', '').strip()
        category = params.get('category', '').strip()
        seller = params.get('seller', '').strip()
        min_price = params.get('min_price', '').strip()
        max_price = params.get('max_price', '').strip()
        featured = params.get('featured', '').lower() == 'true'
        ordering = params.get('ordering', '-created_at').strip()

        if search:
            qs = qs.filter(
                Q(name__icontains=search)
                | Q(description__icontains=search)
                | Q(category__name__icontains=search)
                | Q(seller__entrepreneur_profile__business_name__icontains=search)
            )
        if category:
            if category.isdigit():
                qs = qs.filter(category_id=int(category))
            else:
                qs = qs.filter(category__slug=category)
        if seller and seller.isdigit():
            qs = qs.filter(seller_id=int(seller))
        if min_price:
            try:
                qs = qs.filter(price__gte=float(min_price))
            except ValueError:
                pass
        if max_price:
            try:
                qs = qs.filter(price__lte=float(max_price))
            except ValueError:
                pass
        if featured:
            qs = qs.filter(is_featured=True)

        allowed_order = {
            'price': 'price',
            '-price': '-price',
            'newest': '-created_at',
            '-created_at': '-created_at',
            'created_at': 'created_at',
            'popular': '-views_count',
            'name': 'name',
        }
        qs = qs.order_by(allowed_order.get(ordering, '-created_at'))
        return qs

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        # Increment view count when viewed by someone other than the owner
        if not request.user.is_authenticated or request.user != instance.seller:
            Product.objects.filter(pk=instance.pk).update(views_count=F('views_count') + 1)
            instance.views_count += 1
        serializer = self.get_serializer(instance)
        return Response(serializer.data)

    def perform_create(self, serializer):
        serializer.save(seller=self.request.user)


class ProductEnquiryViewSet(viewsets.ModelViewSet):
    serializer_class = ProductEnquirySerializer

    def get_permissions(self):
        if self.action == 'create':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if not user.is_authenticated:
            return ProductEnquiry.objects.none()

        qs = ProductEnquiry.objects.select_related(
            'product', 'product__seller', 'product__seller__entrepreneur_profile', 'buyer'
        )
        box = self.request.query_params.get('box', '').strip().lower()
        product_id = self.request.query_params.get('product', '').strip()

        if user.is_admin_role and box == 'all':
            pass
        elif box == 'received':
            qs = qs.filter(product__seller=user)
        elif box == 'sent':
            qs = qs.filter(buyer=user)
        else:
            qs = qs.filter(Q(product__seller=user) | Q(buyer=user))

        if product_id and product_id.isdigit():
            qs = qs.filter(product_id=int(product_id))
        return qs

    def perform_create(self, serializer):
        buyer = self.request.user if self.request.user.is_authenticated else None
        serializer.save(buyer=buyer)

    def perform_update(self, serializer):
        enquiry = self.get_object()
        user = self.request.user
        is_seller = enquiry.product.seller == user
        if not (is_seller or user.is_admin_role):
            raise PermissionDenied('Only the seller can update or reply to this enquiry.')
        serializer.save()

    def perform_destroy(self, instance):
        user = self.request.user
        if not (
            instance.product.seller == user
            or instance.buyer == user
            or user.is_admin_role
        ):
            raise PermissionDenied('You do not have permission to delete this enquiry.')
        instance.delete()
