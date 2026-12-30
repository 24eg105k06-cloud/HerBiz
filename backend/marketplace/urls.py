from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ProductCategoryViewSet, ProductEnquiryViewSet, ProductViewSet

router = DefaultRouter()
router.register('categories', ProductCategoryViewSet, basename='category')
router.register('products', ProductViewSet, basename='product')
router.register('enquiries', ProductEnquiryViewSet, basename='enquiry')

urlpatterns = [
    path('', include(router.urls)),
]
