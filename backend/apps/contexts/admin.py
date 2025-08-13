from django.contrib import admin
from .models import ContextEntry, UserPreference

@admin.register(ContextEntry)
class ContextEntryAdmin(admin.ModelAdmin):
    list_display = ['source_type', 'sentiment', 'created_at', 'processed_at', 'content_preview']
    list_filter = ['source_type', 'sentiment', 'created_at', 'processed_at']
    search_fields = ['content', 'processed_insights']
    readonly_fields = ['processed_insights', 'extracted_tasks', 'sentiment', 'urgency_indicators', 'processed_at']
    
    fieldsets = (
        ('Original Content', {
            'fields': ('source_type', 'content', 'source_details')
        }),
        ('AI Analysis', {
            'fields': ('processed_insights', 'extracted_tasks', 'sentiment', 'urgency_indicators', 'processed_at'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at',),
            'classes': ('collapse',)
        }),
    )

    def content_preview(self, obj):
        return obj.content[:100] + '...' if len(obj.content) > 100 else obj.content
    content_preview.short_description = 'Content Preview'

@admin.register(UserPreference)
class UserPreferenceAdmin(admin.ModelAdmin):
    list_display = ['user', 'auto_categorize', 'auto_prioritize', 'created_at']
    list_filter = ['auto_categorize', 'auto_prioritize', 'created_at']
    search_fields = ['user__username', 'user__email']