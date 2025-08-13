'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { 
  Clock, 
  Calendar, 
  Tag, 
  CheckCircle2, 
  Circle, 
  MoreHorizontal,
  AlertTriangle 
} from 'lucide-react'
import PriorityIndicator from './PriorityIndicator'
import { taskAPI } from '../services/api'
import toast from 'react-hot-toast'

export default function TaskList({ filters = {}, onTaskUpdate = () => {} }) {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedTasks, setSelectedTasks] = useState(new Set())

  useEffect(() => {
    fetchTasks()
  }, [filters])

  const fetchTasks = async () => {
    try {
      setLoading(true)
      const response = await taskAPI.getAllTasks()
      let filteredTasks = response.data.results || response.data

      // Apply filters
      if (filters.status) {
        filteredTasks = filteredTasks.filter(task => task.status === filters.status)
      }
      if (filters.priority) {
        filteredTasks = filteredTasks.filter(task => task.priority === filters.priority)
      }
      if (filters.category) {
        filteredTasks = filteredTasks.filter(task => task.category === filters.category)
      }

      setTasks(filteredTasks)
    } catch (error) {
      console.error('Error fetching tasks:', error)
      toast.error('Failed to fetch tasks')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusChange = async (taskId, newStatus) => {
    try {
      const updateData = { status: newStatus }
      if (newStatus === 'completed') {
        updateData.completed_at = new Date().toISOString()
      }
      
      await taskAPI.updateTask(taskId, updateData)
      toast.success('Task updated successfully')
      fetchTasks()
      onTaskUpdate()
    } catch (error) {
      console.error('Error updating task:', error)
      toast.error('Failed to update task')
    }
  }

  const getStatusIcon = (task) => {
    const isCompleted = task.status === 'completed'
    return isCompleted ? (
      <CheckCircle2 
        className="h-5 w-5 text-success-600 cursor-pointer hover:text-success-700" 
        onClick={() => handleStatusChange(task.id, 'pending')}
      />
    ) : (
      <Circle 
        className="h-5 w-5 text-gray-400 cursor-pointer hover:text-primary-600" 
        onClick={() => handleStatusChange(task.id, 'completed')}
      />
    )
  }

  const formatDeadline = (deadline) => {
    if (!deadline) return null
    const date = new Date(deadline)
    const now = new Date()
    const isOverdue = date < now
    
    return (
      <div className={`inline-flex items-center space-x-1 text-xs ${isOverdue ? 'text-danger-600' : 'text-gray-600'}`}>
        {isOverdue && <AlertTriangle className="h-3 w-3" />}
        <Calendar className="h-3 w-3" />
        <span>{format(date, 'MMM dd, yyyy')}</span>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="card p-4 animate-pulse">
            <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
            <div className="h-3 bg-gray-200 rounded w-1/2"></div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {tasks.length === 0 ? (
        <div className="text-center py-12">
          <Circle className="h-12 w-12 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500">No tasks found</p>
        </div>
      ) : (
        tasks.map((task) => (
          <div
            key={task.id}
            className={`card p-4 hover:shadow-md transition-shadow ${
              task.status === 'completed' ? 'opacity-75' : ''
            }`}
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start space-x-3 flex-1">
                {getStatusIcon(task)}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-1">
                    <h3 className={`text-sm font-medium ${
                      task.status === 'completed' ? 'line-through text-gray-500' : 'text-gray-900'
                    }`}>
                      {task.title}
                    </h3>
                    <PriorityIndicator 
                      priority={task.priority} 
                      score={task.priority_score}
                      showScore={true}
                    />
                  </div>
                  
                  {task.description && (
                    <p className="text-sm text-gray-600 mb-2">{task.description}</p>
                  )}
                  
                  {task.ai_enhanced_description && task.ai_enhanced_description !== task.description && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 mb-2">
                      <p className="text-xs text-blue-800 font-medium mb-1">AI Enhancement:</p>
                      <p className="text-sm text-blue-700">{task.ai_enhanced_description}</p>
                    </div>
                  )}

                  <div className="flex items-center space-x-4 text-xs text-gray-500">
                    {task.category_name && (
                      <div className="inline-flex items-center space-x-1">
                        <Tag className="h-3 w-3" />
                        <span>{task.category_name}</span>
                      </div>
                    )}
                    
                    {task.estimated_duration && (
                      <div className="inline-flex items-center space-x-1">
                        <Clock className="h-3 w-3" />
                        <span>{task.estimated_duration}min</span>
                      </div>
                    )}
                    
                    {formatDeadline(task.deadline || task.ai_suggested_deadline)}
                    
                    {task.is_overdue && (
                      <span className="text-danger-600 font-medium">Overdue</span>
                    )}
                  </div>

                  {task.tags && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {task.tags.split(',').map((tag, index) => (
                        <span
                          key={index}
                          className="inline-block bg-gray-100 text-gray-700 text-xs px-2 py-1 rounded"
                        >
                          {tag.trim()}
                        </span>
                      ))}
                    </div>
                  )}

                  {task.ai_reasoning && (
                    <div className="mt-2 text-xs text-gray-500 italic">
                      AI: {task.ai_reasoning}
                    </div>
                  )}
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button className="p-1 hover:bg-gray-100 rounded">
                  <MoreHorizontal className="h-4 w-4 text-gray-400" />
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  )
}