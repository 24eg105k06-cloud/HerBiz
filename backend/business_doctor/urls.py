from django.urls import path
from .views import ChallengeListView, DiagnoseView

urlpatterns = [
    path('challenges/', ChallengeListView.as_view(), name='doctor-challenges'),
    path('diagnose/', DiagnoseView.as_view(), name='doctor-diagnose'),
]
