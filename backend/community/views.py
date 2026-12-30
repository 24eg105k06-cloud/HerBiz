from django.db.models import Count, Q
from rest_framework import generics, permissions, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.models import EntrepreneurProfile
from .models import ConnectionRequest
from .serializers import CommunityEntrepreneurSerializer, ConnectionRequestSerializer


class CommunityEntrepreneurListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = CommunityEntrepreneurSerializer
    pagination_class = None

    def get_queryset(self):
        qs = (
            EntrepreneurProfile.objects.select_related('user')
            .annotate(products_count=Count('user__products', filter=Q(user__products__is_active=True)))
            .order_by('-is_verified', 'business_name')
        )
        search = self.request.query_params.get('search', '').strip()
        category = self.request.query_params.get('category', '').strip()
        location = self.request.query_params.get('location', '').strip()

        if search:
            qs = qs.filter(
                Q(business_name__icontains=search)
                | Q(tagline__icontains=search)
                | Q(bio__icontains=search)
                | Q(user__first_name__icontains=search)
                | Q(user__last_name__icontains=search)
                | Q(location__icontains=search)
            )
        if category:
            qs = qs.filter(business_category=category)
        if location:
            qs = qs.filter(location__icontains=location)
        return qs

    def get_serializer_context(self):
        context = super().get_serializer_context()
        relations = {}
        user = self.request.user
        if user.is_authenticated:
            reqs = ConnectionRequest.objects.filter(Q(sender=user) | Q(receiver=user))
            for req in reqs:
                other_id = req.receiver_id if req.sender_id == user.id else req.sender_id
                relations[other_id] = req
        context['relations'] = relations
        return context


class ConnectionRequestListCreateView(generics.ListCreateAPIView):
    permission_classes = [permissions.IsAuthenticated]
    serializer_class = ConnectionRequestSerializer
    pagination_class = None

    def get_queryset(self):
        user = self.request.user
        qs = ConnectionRequest.objects.select_related(
            'sender', 'sender__entrepreneur_profile', 'receiver', 'receiver__entrepreneur_profile'
        ).filter(Q(sender=user) | Q(receiver=user))

        box = self.request.query_params.get('box', '').strip().lower()
        status_filter = self.request.query_params.get('status', '').strip().lower()

        if box == 'sent':
            qs = qs.filter(sender=user)
        elif box == 'received':
            qs = qs.filter(receiver=user)
        elif box == 'accepted':
            qs = qs.filter(status=ConnectionRequest.Status.ACCEPTED)

        if status_filter in ('pending', 'accepted', 'rejected'):
            qs = qs.filter(status=status_filter)
        return qs

    def perform_create(self, serializer):
        serializer.save(sender=self.request.user)


class ConnectionRespondView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request, pk):
        try:
            conn = ConnectionRequest.objects.select_related(
                'sender', 'sender__entrepreneur_profile', 'receiver', 'receiver__entrepreneur_profile'
            ).get(pk=pk)
        except ConnectionRequest.DoesNotExist:
            return Response({'detail': 'Connection request not found.'}, status=status.HTTP_404_NOT_FOUND)

        if conn.receiver != request.user and not request.user.is_admin_role:
            raise PermissionDenied('Only the recipient can accept or reject this request.')

        action = str(request.data.get('action', '')).strip().lower()
        if action not in ('accept', 'reject'):
            return Response(
                {'detail': 'Invalid action. Use "accept" or "reject".'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        conn.status = (
            ConnectionRequest.Status.ACCEPTED
            if action == 'accept'
            else ConnectionRequest.Status.REJECTED
        )
        conn.save(update_fields=['status', 'updated_at'])
        return Response(ConnectionRequestSerializer(conn, context={'request': request}).data)


class ConnectionDeleteView(generics.DestroyAPIView):
    permission_classes = [permissions.IsAuthenticated]
    queryset = ConnectionRequest.objects.all()

    def perform_destroy(self, instance):
        user = self.request.user
        if user not in (instance.sender, instance.receiver) and not user.is_admin_role:
            raise PermissionDenied('You do not have permission to remove this connection.')
        instance.delete()
