from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from django.utils import timezone
from .models import Task, Category
from .serializers import TaskSerializer, TaskCreateSerializer, CategorySerializer
from apps.contexts.models import ContextEntry
from apps.ai_engine.ai_service import GeminiAIService

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer

    def perform_create(self, serializer):
        serializer.save()

class TaskViewSet(viewsets.ModelViewSet):
    queryset = Task.objects.all()
    serializer_class = TaskSerializer

    def get_serializer_class(self):
        if self.action == 'create':
            return TaskCreateSerializer
        return TaskSerializer

    def perform_create(self, serializer):
        task = serializer.save()
        
        # Get recent context for AI enhancement
        recent_contexts = ContextEntry.objects.filter(
            created_at__gte=timezone.now() - timezone.timedelta(days=7)
        )[:10]
        
        context_data = [entry.content for entry in recent_contexts]
        
        # Enhance task with AI
        ai_service = GeminiAIService()
        task_data = {
            'title': task.title,
            'description': task.description,
            'category': task.category.name if task.category else '',
        }
        
        enhancement = ai_service.enhance_task(task_data, context_data)
        
        # Update task with AI enhancements
        task.priority_score = enhancement.get('priority_score', 0.5)
        task.priority = enhancement.get('priority_level', 'medium')
        task.ai_enhanced_description = enhancement.get('enhanced_description', '')
        task.ai_reasoning = enhancement.get('reasoning', '')
        task.estimated_duration = enhancement.get('estimated_duration', 60)
        
        # Set suggested deadline if provided
        if enhancement.get('suggested_deadline'):
            try:
                from datetime import datetime
                task.ai_suggested_deadline = datetime.fromisoformat(
                    enhancement['suggested_deadline'].replace('Z', '+00:00')
                )
            except:
                pass
        
        # Auto-categorize if no category provided
        if not task.category and enhancement.get('suggested_category'):
            category, created = Category.objects.get_or_create(
                name=enhancement['suggested_category']
            )
            task.category = category
            if not created:
                category.usage_count += 1
                category.save()
        
        # Add suggested tags
        if enhancement.get('suggested_tags'):
            existing_tags = task.get_tags_list()
            new_tags = existing_tags + enhancement['suggested_tags']
            task.set_tags_list(list(set(new_tags)))  # Remove duplicates
        
        task.save()

    @action(detail=False, methods=['post'])
    def get_ai_suggestions(self, request):
        """Get AI-powered task suggestions based on context"""
        ai_service = GeminiAIService()
        
        # Get recent context entries
        recent_contexts = ContextEntry.objects.filter(
            created_at__gte=timezone.now() - timezone.timedelta(days=3)
        )[:15]
        
        context_data = [entry.content for entry in recent_contexts]
        
        # Get current tasks
        current_tasks = Task.objects.filter(status__in=['pending', 'in_progress'])[:10]
        current_task_data = [{
            'title': task.title,
            'description': task.description,
            'priority': task.priority,
        } for task in current_tasks]
        
        # Get AI suggestions
        suggestions = ai_service.get_task_suggestions(context_data, current_task_data)
        
        return Response({'suggestions': suggestions})

    @action(detail=False, methods=['post'])
    def reprioritize_tasks(self, request):
        """Re-prioritize all pending tasks using AI"""
        ai_service = GeminiAIService()
        
        # Get pending tasks
        tasks = Task.objects.filter(status__in=['pending', 'in_progress']).order_by('-created_at')[:20]
        
        # Get recent context
        recent_contexts = ContextEntry.objects.filter(
            created_at__gte=timezone.now() - timezone.timedelta(days=2)
        )[:10]
        context_data = [entry.content for entry in recent_contexts]
        
        # Prepare task data for AI
        task_data = [{
            'title': task.title,
            'description': task.description,
            'current_priority': task.priority,
        } for task in tasks]
        
        # Get AI prioritization
        priorities = ai_service.prioritize_tasks(task_data, context_data)
        
        # Update tasks with new priorities
        updated_count = 0
        for priority_data in priorities:
            try:
                task_index = priority_data.get('task_index', 0)
                if 0 <= task_index < len(tasks):
                    task = tasks[task_index]
                    task.priority_score = priority_data.get('priority_score', task.priority_score)
                    task.priority = priority_data.get('priority_level', task.priority)
                    task.ai_reasoning = priority_data.get('reasoning', '')
                    task.save()
                    updated_count += 1
            except Exception as e:
                print(f"Error updating task priority: {e}")
                continue
        
        return Response({
            'message': f'Updated priorities for {updated_count} tasks',
            'updated_count': updated_count
        })

    @action(detail=False, methods=['get'])
    def analytics(self, request):
        """Get task analytics and insights"""
        total_tasks = Task.objects.count()
        completed_tasks = Task.objects.filter(status='completed').count()
        pending_tasks = Task.objects.filter(status='pending').count()
        overdue_tasks = Task.objects.filter(
            deadline__lt=timezone.now(),
            status__in=['pending', 'in_progress']
        ).count()
        
        # Priority distribution
        priority_dist = {}
        for priority, _ in Task.PRIORITY_CHOICES:
            priority_dist[priority] = Task.objects.filter(priority=priority).count()
        
        # Category distribution
        category_dist = {}
        for category in Category.objects.all():
            category_dist[category.name] = Task.objects.filter(category=category).count()
        
        return Response({
            'total_tasks': total_tasks,
            'completed_tasks': completed_tasks,
            'pending_tasks': pending_tasks,
            'overdue_tasks': overdue_tasks,
            'completion_rate': (completed_tasks / total_tasks * 100) if total_tasks > 0 else 0,
            'priority_distribution': priority_dist,
            'category_distribution': category_dist,
        })