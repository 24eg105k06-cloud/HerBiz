from django.urls import include, path
from rest_framework.routers import DefaultRouter
from .views import MaterialInterestViewSet, MaterialListingViewSet

router = DefaultRouter()
router.register('materials', MaterialListingViewSet, basename='material')
router.register('interests', MaterialInterestViewSet, basename='material-interest')

urlpatterns = [
    path('', include(router.urls)),
]
