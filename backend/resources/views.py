from django.db.models import Q
from rest_framework import viewsets
from accounts.permissions import IsAdminRoleOrReadOnly
from .models import BusinessResource
from .serializers import BusinessResourceSerializer


class BusinessResourceViewSet(viewsets.ModelViewSet):
    serializer_class = BusinessResourceSerializer
    permission_classes = [IsAdminRoleOrReadOnly]
    pagination_class = None

    def get_queryset(self):
        qs = BusinessResource.objects.all()
        search = self.request.query_params.get('search', '').strip()
        category = self.request.query_params.get('category', '').strip()
        featured = self.request.query_params.get('featured', '').lower() == 'true'

        if search:
            qs = qs.filter(
                Q(title__icontains=search)
                | Q(description__icontains=search)
                | Q(organization__icontains=search)
                | Q(eligibility__icontains=search)
            )
        if category:
            qs = qs.filter(category=category)
        if featured:
            qs = qs.filter(is_featured=True)
        return qs
