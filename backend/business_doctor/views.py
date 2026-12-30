from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .engine import CHALLENGE_LIBRARY, diagnose_business


class ChallengeListView(APIView):
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        challenges = [
            {'id': item['id'], 'title': item['title'], 'summary': item['summary']}
            for item in CHALLENGE_LIBRARY.values()
        ]
        return Response({
            'engine': 'rule-based',
            'engine_label': 'Python Rule-Based Recommendation Engine',
            'challenges': challenges,
        })


class DiagnoseView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        challenge_id = str(request.data.get('challenge', '')).strip()
        if challenge_id not in CHALLENGE_LIBRARY:
            return Response(
                {
                    'detail': 'Please select a valid business challenge.',
                    'valid_challenges': list(CHALLENGE_LIBRARY.keys()),
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        result = diagnose_business(
            challenge_id=challenge_id,
            business_stage=str(request.data.get('business_stage', '')).strip(),
            monthly_budget=str(request.data.get('monthly_budget', '')).strip(),
            category=str(request.data.get('category', '')).strip(),
            notes=str(request.data.get('notes', '')).strip(),
        )
        return Response(result)
