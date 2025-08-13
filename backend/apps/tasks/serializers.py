from rest_framework import serializers
from .models import Task, Category

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ['id', 'name', 'color', 'usage_count', 'created_at']
        read_only_fields = ['usage_count', 'created_at']

class TaskSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    tags_list = serializers.ListField(
        child=serializers.CharField(max_length=50),
        required=False,
        write_only=True
    )
    is_overdue = serializers.BooleanField(read_only=True)

    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'category', 'category_name',
            'tags', 'tags_list', 'priority', 'priority_score',
            'ai_enhanced_description', 'ai_suggested_deadline', 'ai_reasoning',
            'status', 'deadline', 'estimated_duration', 'is_overdue',
            'created_at', 'updated_at', 'completed_at'
        ]
        read_only_fields = ['priority_score', 'ai_enhanced_description', 
                           'ai_suggested_deadline', 'ai_reasoning', 'created_at', 
                           'updated_at', 'completed_at']

    def create(self, validated_data):
        tags_list = validated_data.pop('tags_list', [])
        task = Task.objects.create(**validated_data)
        if tags_list:
            task.set_tags_list(tags_list)
            task.save()
        return task

    def update(self, instance, validated_data):
        tags_list = validated_data.pop('tags_list', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        if tags_list is not None:
            instance.set_tags_list(tags_list)
        instance.save()
        return instance

class TaskCreateSerializer(serializers.ModelSerializer):
    tags_list = serializers.ListField(
        child=serializers.CharField(max_length=50),
        required=False
    )

    class Meta:
        model = Task
        fields = [
            'title', 'description', 'category', 'tags_list',
            'deadline', 'estimated_duration'
        ]

    def create(self, validated_data):
        tags_list = validated_data.pop('tags_list', [])
        task = Task.objects.create(**validated_data)
        if tags_list:
            task.set_tags_list(tags_list)
            task.save()
        return task