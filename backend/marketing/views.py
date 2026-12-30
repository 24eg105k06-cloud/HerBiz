from decimal import Decimal, InvalidOperation
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .engine import generate_marketing_kit


class MarketingGenerateView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        product_name = str(request.data.get('product_name', '')).strip()
        if not product_name:
            return Response(
                {'product_name': ['Please enter a product name.']},
                status=status.HTTP_400_BAD_REQUEST,
            )

        result = generate_marketing_kit(
            product_name=product_name,
            category=str(request.data.get('category', '')).strip(),
            target_audience=str(request.data.get('target_audience', '')).strip(),
            key_features=str(request.data.get('key_features', '')).strip(),
            price=str(request.data.get('price', '')).strip(),
            tone=str(request.data.get('tone', 'warm')).strip(),
        )
        return Response(result)


class ProfitCalculatorView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        def to_decimal(field, default='0'):
            raw = request.data.get(field, default)
            try:
                val = Decimal(str(raw if raw not in (None, '') else default))
            except (InvalidOperation, ValueError):
                raise ValueError(f'Invalid numeric value for {field}.')
            if val < 0:
                raise ValueError(f'{field.replace("_", " ").capitalize()} cannot be negative.')
            return val

        try:
            production_cost = to_decimal('production_cost')
            packaging_cost = to_decimal('packaging_cost')
            delivery_cost = to_decimal('delivery_cost')
            selling_price = to_decimal('selling_price')
            quantity_sold = int(request.data.get('quantity_sold', 1))
            if quantity_sold < 1:
                raise ValueError('Quantity sold must be at least 1.')
        except (ValueError, TypeError) as exc:
            return Response({'detail': str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        unit_cost = production_cost + packaging_cost + delivery_cost
        total_production = production_cost * quantity_sold
        total_packaging = packaging_cost * quantity_sold
        total_delivery = delivery_cost * quantity_sold
        total_expenses = unit_cost * quantity_sold
        total_revenue = selling_price * quantity_sold
        net_profit = total_revenue - total_expenses
        profit_margin = (net_profit / total_revenue * Decimal('100')) if total_revenue > 0 else Decimal('0')
        profit_per_unit = selling_price - unit_cost
        break_even_price = unit_cost

        if net_profit < 0:
            health = 'loss'
            advice = (
                f'Currently losing ₹{abs(profit_per_unit):.2f} per unit. '
                f'Raise your selling price above ₹{break_even_price:.2f} or reduce packaging/production costs.'
            )
        elif profit_margin < 15:
            health = 'thin'
            advice = (
                f'Margin is thin ({profit_margin:.1f}%). Try bulk/reusable packaging from Green Exchange '
                f'or bundle products to reach a healthier 25–40% margin.'
            )
        elif profit_margin < 35:
            health = 'healthy'
            advice = (
                f'Solid margin ({profit_margin:.1f}%). Keep tracking delivery costs and consider '
                f'testing small bundle offers to grow order value.'
            )
        else:
            health = 'strong'
            advice = (
                f'Strong margin ({profit_margin:.1f}%)! You have comfortable room for promotional '
                f'discounts, festive gift wrapping, or customer referral incentives.'
            )

        return Response({
            'inputs': {
                'production_cost': float(production_cost),
                'packaging_cost': float(packaging_cost),
                'delivery_cost': float(delivery_cost),
                'selling_price': float(selling_price),
                'quantity_sold': quantity_sold,
            },
            'results': {
                'unit_cost': round(float(unit_cost), 2),
                'profit_per_unit': round(float(profit_per_unit), 2),
                'break_even_price': round(float(break_even_price), 2),
                'total_production': round(float(total_production), 2),
                'total_packaging': round(float(total_packaging), 2),
                'total_delivery': round(float(total_delivery), 2),
                'total_expenses': round(float(total_expenses), 2),
                'total_revenue': round(float(total_revenue), 2),
                'net_profit': round(float(net_profit), 2),
                'profit_margin': round(float(profit_margin), 2),
                'health': health,
                'advice': advice,
            },
            'breakdown_chart': [
                {'name': 'Production', 'value': round(float(total_production), 2)},
                {'name': 'Packaging', 'value': round(float(total_packaging), 2)},
                {'name': 'Delivery', 'value': round(float(total_delivery), 2)},
            ],
            'summary_chart': [
                {'name': 'Total Expenses', 'amount': round(float(total_expenses), 2)},
                {'name': 'Total Revenue', 'amount': round(float(total_revenue), 2)},
                {'name': 'Net Profit', 'amount': round(float(net_profit), 2)},
            ],
        })
