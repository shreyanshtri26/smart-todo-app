from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import ContextEntry, UserPreference
from .serializers import ContextEntrySerializer, ContextCreateSerializer, UserPreferenceSerializer
from apps.ai_engine.ai_service import GeminiAIService

class ContextEntryViewSet(viewsets.ModelViewSet):
    queryset = ContextEntry.objects.all()
    serializer_class = ContextEntrySerializer

    def get_serializer_class(self):
        if self.action == 'create':
            return ContextCreateSerializer
        return ContextEntrySerializer

    def perform_create(self, serializer):
        context_entry = serializer.save()
        
        # Process with AI
        ai_service = GeminiAIService()