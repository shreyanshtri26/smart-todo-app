import google.generativeai as genai
import json
from datetime import datetime, timedelta
from django.conf import settings
from typing import List, Dict, Any

class GeminiAIService:
    def __init__(self):
        genai.configure(api_key=settings.GEMINI_API_KEY)
        self.model = genai.GenerativeModel('gemini-pro')

    def analyze_context(self, context_content: str, source_type: str) -> Dict[str, Any]:
        """Analyze daily context and extract insights"""
        prompt = f"""
        Analyze this {source_type} content and extract insights:
        
        Content: "{context_content}"
        
        Please provide a JSON response with:
        1. processed_insights: Key insights and summary
        2. extracted_tasks: List of potential tasks mentioned
        3. sentiment: overall sentiment (positive/neutral/negative)
        4. urgency_indicators: List of urgent keywords or phrases found
        5. deadlines_mentioned: Any dates or deadlines mentioned
        
        Format as valid JSON only.
        """
        
        try:
            response = self.model.generate_content(prompt)
            result = json.loads(response.text.strip().replace('```json', '').replace('```', ''))
            return result
        except Exception as e:
            print(f"AI Context Analysis Error: {str(e)}")
            return {
                'processed_insights': 'Analysis failed',
                'extracted_tasks': [],
                'sentiment': 'neutral',
                'urgency_indicators': [],
                'deadlines_mentioned': []
            }

    def enhance_task(self, task_data: Dict[str, Any], context_data: List[str] = None) -> Dict[str, Any]:
        """Enhance task with AI-powered insights"""
        context_str = "\n".join(context_data) if context_data else "No additional context"
        
        prompt = f"""
        Enhance this task with intelligent analysis:
        
        Task: {task_data.get('title', '')}
        Description: {task_data.get('description', '')}
        Category: {task_data.get('category', '')}
        
        Recent Context:
        {context_str}
        
        Please provide a JSON response with:
        1. priority_score: Float between 0-1 (1 being highest priority)
        2. priority_level: One of (low/medium/high/urgent)
        3. enhanced_description: Improved task description with context
        4. suggested_deadline: ISO datetime string for suggested completion
        5. estimated_duration: Estimated time in minutes
        6. suggested_category: Best fitting category
        7. suggested_tags: Array of relevant tags
        8. reasoning: Explanation of AI decisions
        
        Consider urgency, complexity, dependencies, and context. Format as valid JSON only.
        """
        
        try:
            response = self.model.generate_content(prompt)
            result = json.loads(response.text.strip().replace('```json', '').replace('```', ''))
            
            # Validate and set defaults
            result['priority_score'] = max(0.0, min(1.0, float(result.get('priority_score', 0.5))))
            if result.get('priority_level') not in ['low', 'medium', 'high', 'urgent']:
                result['priority_level'] = 'medium'
                
            return result
        except Exception as e:
            print(f"AI Task Enhancement Error: {str(e)}")
            return {
                'priority_score': 0.5,
                'priority_level': 'medium',
                'enhanced_description': task_data.get('description', ''),
                'suggested_deadline': None,
                'estimated_duration': 60,
                'suggested_category': task_data.get('category', ''),
                'suggested_tags': [],
                'reasoning': 'AI enhancement unavailable'
            }

    def get_task_suggestions(self, context_entries: List[str], current_tasks: List[Dict]) -> List[Dict]:
        """Generate task suggestions based on context"""
        context_str = "\n".join(context_entries[-10:])  # Last 10 entries
        current_tasks_str = "\n".join([f"- {task.get('title', '')}: {task.get('description', '')}" 
                                     for task in current_tasks[:5]])
        
        prompt = f"""
        Based on recent context and current tasks, suggest new tasks:
        
        Recent Context:
        {context_str}
        
        Current Tasks:
        {current_tasks_str}
        
        Suggest 3-5 new tasks that would be helpful based on the context.
        Provide JSON response with array of tasks, each having:
        - title: Task title
        - description: Detailed description
        - priority: low/medium/high/urgent
        - category: Suggested category
        - reasoning: Why this task is suggested
        
        Format as valid JSON only.
        """
        
        try:
            response = self.model.generate_content(prompt)
            result = json.loads(response.text.strip().replace('```json', '').replace('```', ''))
            return result.get('suggested_tasks', result if isinstance(result, list) else [])
        except Exception as e:
            print(f"AI Task Suggestions Error: {str(e)}")
            return []

    def prioritize_tasks(self, tasks: List[Dict], context_data: List[str] = None) -> List[Dict]:
        """Re-prioritize existing tasks based on context"""
        tasks_str = "\n".join([f"{i+1}. {task.get('title', '')}: {task.get('description', '')}" 
                              for i, task in enumerate(tasks)])
        context_str = "\n".join(context_data[-5:]) if context_data else "No recent context"
        
        prompt = f"""
        Re-prioritize these tasks based on context:
        
        Tasks:
        {tasks_str}
        
        Recent Context:
        {context_str}
        
        Provide JSON response with array of task priorities:
        - task_index: Original index (0-based)
        - priority_score: Float 0-1
        - priority_level: low/medium/high/urgent
        - reasoning: Brief explanation
        
        Format as valid JSON only.
        """
        
        try:
            response = self.model.generate_content(prompt)
            result = json.loads(response.text.strip().replace('```json', '').replace('```', ''))
            return result.get('priorities', result if isinstance(result, list) else [])
        except Exception as e:
            print(f"AI Task Prioritization Error: {str(e)}")
            return []