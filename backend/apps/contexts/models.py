from django.db import models
from django.contrib.auth.models import User

class ContextEntry(models.Model):
    SOURCE_CHOICES = [
        ('whatsapp', 'WhatsApp'),
        ('email', 'Email'),
        ('notes', 'Notes'),
        ('calendar', 'Calendar'),
        ('other', 'Other'),
    ]

    content = models.TextField()
    source_type = models.CharField(max_length=20, choices=SOURCE_CHOICES)
    source_details = models.JSONField(default=dict, blank=True)  # Additional metadata
    
    # AI processed insights
    processed_insights = models.TextField(blank=True)
    extracted_tasks = models.JSONField(default=list, blank=True)
    sentiment = models.CharField(max_length=20, blank=True)
    urgency_indicators = models.JSONField(default=list, blank=True)
    
    # Timestamps
    created_at = models.DateTimeField(auto_now_add=True)
    processed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-created_at']
        verbose_name_plural = 'context entries'

    def __str__(self):
        return f"{self.source_type} - {self.content[:50]}..."

class UserPreference(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    
    # Work preferences
    work_hours_start = models.TimeField(default='09:00')
    work_hours_end = models.TimeField(default='17:00')
    preferred_task_duration = models.IntegerField(default=60)  # minutes
    
    # AI preferences
    ai_aggressiveness = models.FloatField(default=0.7)  # 0-1 scale
    auto_categorize = models.BooleanField(default=True)
    auto_prioritize = models.BooleanField(default=True)
    
    # Notification preferences
    deadline_reminder_hours = models.IntegerField(default=24)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"Preferences for {self.user.username}"