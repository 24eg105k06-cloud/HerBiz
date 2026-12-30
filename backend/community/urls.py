from django.urls import path
from .views import (
    CommunityEntrepreneurListView,
    ConnectionDeleteView,
    ConnectionRequestListCreateView,
    ConnectionRespondView,
)

urlpatterns = [
    path('entrepreneurs/', CommunityEntrepreneurListView.as_view(), name='community-entrepreneurs'),
    path('connections/', ConnectionRequestListCreateView.as_view(), name='community-connections'),
    path('connections/<int:pk>/respond/', ConnectionRespondView.as_view(), name='community-connection-respond'),
    path('connections/<int:pk>/', ConnectionDeleteView.as_view(), name='community-connection-delete'),
]
