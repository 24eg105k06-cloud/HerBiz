from django.urls import path
from .views import DashboardSummaryView, PlatformStatsView

urlpatterns = [
    path('summary/', DashboardSummaryView.as_view(), name='dashboard-summary'),
    path('platform-stats/', PlatformStatsView.as_view(), name='platform-stats'),
]
