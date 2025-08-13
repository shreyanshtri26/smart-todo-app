from rest_framework import serializers
from .models import ContextEntry, UserPreference

class ContextEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = ContextEntry
        fields = [
            'id', 'content', 'source_type', 'source_details',
            'processed_insights', 'extracted_tasks', 'sentiment',
            'urgency_indicators', 'created_at', 'processed_at'
        ]
        read_only_fields = ['processed_insights', 'extracted_tasks', 
                           'sentiment', 'urgency_indicators', 'processed_at']

class ContextCreateSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContextEntry
        fields = ['content', 'source_type', 'source_details']

class UserPreferenceSerializer(serializers.ModelSerializer):
    class Meta:
        model = UserPreference
        fields = [
            'work_hours_start', 'work_hours_end', 'preferred_task_duration',
            'ai_aggressiveness', 'auto_categorize', 'auto_prioritize',
            'deadline_reminder_hours'
        ]