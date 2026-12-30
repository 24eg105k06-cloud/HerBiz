"""HERBIZ URL Configuration."""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path, re_path
from django.views.static import serve


def api_health(request):
    return JsonResponse({
        'status': 'ok',
        'service': 'HERBIZ API',
        'tagline': 'Empowering Women. Growing Businesses.',
        'version': '1.0.0',
    })


urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/health/', api_health, name='api-health'),
    path('api/auth/', include('accounts.urls')),
    path('api/marketplace/', include('marketplace.urls')),
    path('api/dashboard/', include('dashboard.urls')),
    path('api/business-doctor/', include('business_doctor.urls')),
    path('api/marketing/', include('marketing.urls')),
    path('api/resources/', include('resources.urls')),
    path('api/community/', include('community.urls')),
    path('api/green-exchange/', include('green_exchange.urls')),
]

# Serve local uploaded media during development, or when SERVE_MEDIA=True
# without Cloudinary. (Note: Render's local filesystem is ephemeral —
# configure CLOUDINARY_URL for persistent production uploads.)
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
elif settings.SERVE_MEDIA and not settings.USE_CLOUDINARY:
    urlpatterns += [
        re_path(r'^media/(?P<path>.*)$', serve, {'document_root': settings.MEDIA_ROOT}),
    ]
