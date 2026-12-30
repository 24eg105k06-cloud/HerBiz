from django.db.models import Count, Q
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from .models import EntrepreneurProfile
from .serializers import (
    EntrepreneurProfileSerializer,
    LoginSerializer,
    ProfileUpdateSerializer,
    RegisterSerializer,
    UserSerializer,
)


def _issue_tokens(user):
    refresh = RefreshToken.for_user(user)
    return {
        'refresh': str(refresh),
        'access': str(refresh.access_token),
    }


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = RegisterSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        tokens = _issue_tokens(user)
        return Response(
            {
                'message': 'Account created successfully. Welcome to HERBIZ!',
                'user': UserSerializer(user, context={'request': request}).data,
                'tokens': tokens,
            },
            status=status.HTTP_201_CREATED,
        )


class LoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        tokens = _issue_tokens(user)
        return Response(
            {
                'message': 'Login successful.',
                'user': UserSerializer(user, context={'request': request}).data,
                'tokens': tokens,
            }
        )


class LogoutView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        refresh_token = request.data.get('refresh')
        if refresh_token:
            try:
                token = RefreshToken(refresh_token)
                token.blacklist()
            except TokenError:
                pass
        return Response({'message': 'Logged out successfully.'})


class MeView(APIView):
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get(self, request):
        return Response(UserSerializer(request.user, context={'request': request}).data)

    def patch(self, request):
        return self._update(request, partial=True)

    def put(self, request):
        return self._update(request, partial=False)

    def _update(self, request, partial=True):
        user = request.user
        # Support flat entrepreneur fields on multipart uploads (e.g., profile_image)
        if 'profile_image' in request.FILES and user.is_entrepreneur:
            profile, _ = EntrepreneurProfile.objects.get_or_create(
                user=user,
                defaults={'business_name': f"{user.get_full_name() or user.username}'s Studio"},
            )
            profile.profile_image = request.FILES['profile_image']
            profile.save()

        serializer = ProfileUpdateSerializer(user, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        serializer.save()

        # Also update entrepreneur_profile fields sent directly in multipart forms
        if request.content_type and 'multipart' in request.content_type and user.is_entrepreneur:
            ep_fields = [
                'business_name', 'business_category', 'tagline', 'bio',
                'location', 'website', 'instagram_handle', 'whatsapp_number', 'years_active',
            ]
            profile = getattr(user, 'entrepreneur_profile', None)
            if profile:
                updated = False
                for field in ep_fields:
                    if field in request.data:
                        val = request.data[field]
                        if field == 'years_active':
                            try:
                                val = max(0, int(val))
                            except (ValueError, TypeError):
                                continue
                        setattr(profile, field, val)
                        updated = True
                if updated:
                    profile.save()

        user.refresh_from_db()
        return Response(UserSerializer(user, context={'request': request}).data)


class EntrepreneurProfileListView(generics.ListAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = EntrepreneurProfileSerializer

    def get_queryset(self):
        qs = (
            EntrepreneurProfile.objects.select_related('user')
            .annotate(products_count_annotated=Count('user__products', filter=Q(user__products__is_active=True)))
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
                | Q(user__username__icontains=search)
            )
        if category:
            qs = qs.filter(business_category=category)
        if location:
            qs = qs.filter(location__icontains=location)
        return qs


class EntrepreneurProfileDetailView(generics.RetrieveAPIView):
    permission_classes = [permissions.AllowAny]
    serializer_class = EntrepreneurProfileSerializer
    queryset = EntrepreneurProfile.objects.select_related('user').annotate(
        products_count_annotated=Count('user__products', filter=Q(user__products__is_active=True))
    )
