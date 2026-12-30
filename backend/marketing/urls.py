from django.urls import path
from .views import MarketingGenerateView, ProfitCalculatorView

urlpatterns = [
    path('generate/', MarketingGenerateView.as_view(), name='marketing-generate'),
    path('calculate-profit/', ProfitCalculatorView.as_view(), name='calculate-profit'),
]
