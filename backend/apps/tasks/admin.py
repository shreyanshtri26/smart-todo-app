from django.contrib import admin
from .models import Task, Category

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'color', 'usage_count', 'created_at']
    list_filter = ['created_at']
    search_fields = ['name']
    readonly_fields = ['usage_count']

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ['title', 'priority', 'priority_score', 'status', 'category', 'deadline', 'is_overdue', 'created_at']
    list_filter = ['status', 'priority', 'category', 'created_at']
    search_fields = ['title', 'description']
    readonly_fields = ['priority_score', 'ai_enhanced_description', 'ai_suggested_deadline', 'ai_reasoning', 'created_at', 'updated_at', 'completed_at']
    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'description', 'category', 'tags')
        }),
        ('Task Management', {
            'fields': ('status', 'priority', 'deadline', 'estimated_duration')
        }),
        ('AI Enhancements', {
            'fields': ('priority_score', 'ai_enhanced_description', 'ai_suggested_deadline', 'ai_reasoning'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'completed_at'),
            'classes': ('collapse',)
        }),
    )

    def is_overdue(self, obj):
        return obj.is_overdue
    is_overdue.boolean = True
    is_overdue.short_description = 'Overdue'