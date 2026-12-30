from django.db.models import Count, Q
from rest_framework import permissions, viewsets
from rest_framework.exceptions import PermissionDenied
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser

from accounts.permissions import IsOwnerOrAdmin
from .models import MaterialInterest, MaterialListing
from .serializers import MaterialInterestSerializer, MaterialListingSerializer


class MaterialListingViewSet(viewsets.ModelViewSet):
    serializer_class = MaterialListingSerializer
    parser_classes = [JSONParser, MultiPartParser, FormParser]
    owner_field = 'owner'
    pagination_class = None

    def get_permissions(self):
        if self.action in ['list', 'retrieve']:
            return [permissions.AllowAny()]
        if self.action == 'create':
            return [permissions.IsAuthenticated()]
        return [permissions.IsAuthenticated(), IsOwnerOrAdmin()]

    def get_queryset(self):
        qs = (
            MaterialListing.objects.select_related('owner', 'owner__entrepreneur_profile')
            .annotate(interests_count=Count('interests'))
        )
        params = self.request.query_params
        mine = params.get('mine', '').lower() == 'true'
        search = params.get('search', '').strip()
        category = params.get('category', '').strip()
        condition = params.get('condition', '').strip()
        price_type = params.get('price_type', '').strip()
        status_filter = params.get('status', '').strip()

        if mine:
            if not self.request.user.is_authenticated:
                return qs.none()
            qs = qs.filter(owner=self.request.user)
        elif status_filter:
            qs = qs.filter(status=status_filter)

        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(location__icontains=search)
                | Q(owner__entrepreneur_profile__business_name__icontains=search)
            )
        if category:
            qs = qs.filter(category=category)
        if condition:
            qs = qs.filter(condition=condition)
        if price_type:
            qs = qs.filter(price_type=price_type)
        return qs

    def get_serializer_context(self):
        context = super().get_serializer_context()
        user = self.request.user
        if user.is_authenticated:
            context['user_interest_ids'] = set(
                MaterialInterest.objects.filter(interested_user=user).values_list('material_id', flat=True)
            )
        else:
            context['user_interest_ids'] = set()
        return context

    def perform_create(self, serializer):
        location = serializer.validated_data.get('location') or self.request.user.location
        serializer.save(owner=self.request.user, location=location)


class MaterialInterestViewSet(viewsets.ModelViewSet):
    serializer_class = MaterialInterestSerializer
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def get_queryset(self):
        user = self.request.user
        qs = MaterialInterest.objects.select_related(
            'material', 'material__owner', 'interested_user', 'interested_user__entrepreneur_profile'
        )
        box = self.request.query_params.get('box', '').strip().lower()
        if box == 'received':
            return qs.filter(material__owner=user)
        if box == 'sent':
            return qs.filter(interested_user=user)
        return qs.filter(Q(material__owner=user) | Q(interested_user=user))

    def perform_create(self, serializer):
        serializer.save(interested_user=self.request.user)

    def perform_update(self, serializer):
        instance = self.get_object()
        if instance.material.owner != self.request.user and not self.request.user.is_admin_role:
            raise PermissionDenied('Only the listing owner can respond to interest requests.')
        updated = serializer.save()
        if updated.status == 'accepted' and updated.material.status == 'available':
            updated.material.status = 'reserved'
            updated.material.save(update_fields=['status', 'updated_at'])

    def perform_destroy(self, instance):
        if (
            instance.interested_user != self.request.user
            and instance.material.owner != self.request.user
            and not self.request.user.is_admin_role
        ):
            raise PermissionDenied('You do not have permission to delete this request.')
        instance.delete()
