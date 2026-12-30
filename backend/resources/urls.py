from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import BusinessResourceViewSet

router = DefaultRouter()
router.register('', BusinessResourceViewSet, basename='resource')

urlpatterns = [
    path('', include(router.urls)),
]
