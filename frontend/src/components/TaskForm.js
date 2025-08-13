'use client'

import { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { X, Sparkles, Calendar, Clock } from 'lucide-react'
import { taskAPI } from '../services/api'
import toast from 'react-hot-toast'

export default function TaskForm({ isOpen, onClose, task = null, onSuccess = () => {} }) {
  const [categories, setCategories] = useState([])
  const [aiSuggestions, setAISuggestions] = useState(null)
  const [loadingAI, setLoadingAI] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch,
    setValue
  } = useForm({
    defaultValues: {
      title: task?.title || '',
      description: task?.description || '',
      category: task?.category || '',
      deadline: task?.deadline ? new Date(task.deadline).toISOString().slice(0, 16) : '',
      estimated_duration: task?.estimated_duration || 60,
      tags_list: task?.tags ? task.tags.split(',').map(t => t.trim()) : []
    }
  })

  const watchedTitle = watch('title')
  const watchedDescription = watch('description')

  useEffect(() => {
    if (isOpen) {
      fetchCategories()
      if (task) {
        reset({
          title: task.title || '',
          description: task.description || '',
          category: task.category || '',
          deadline: task.deadline ? new Date(task.deadline).toISOString().slice(0, 16) : '',
          estimated_duration: task.estimated_duration || 60,
          tags_list: task.tags ? task.tags.split(',').map(t => t.trim()) : []
        })
      } else {
        reset({
          title: '',
          description: '',
          category: '',
          deadline: '',
          estimated_duration: 60,
          tags_list: []
        })
      }
    }
  }, [isOpen, task, reset])

  const fetchCategories = async () => {
    try {
      const response = await taskAPI.getCategories()
      setCategories(response.data.results || response.data)
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const getAISuggestions = async () => {
    if (!watchedTitle.trim()) {
      toast.error('Please enter a task title first')
      return
    }

    try {
      setLoadingAI(true)
      const response = await taskAPI.getAISuggestions()
      
      // This is a simplified approach - in reality, you'd want to enhance individual tasks
      const suggestions = response.data.suggestions?.[0] || {}
      
      setAISuggestions({
        enhanced_description: suggestions.description || watchedDescription,
        suggested_category: suggestions.category || '',
        priority: suggestions.priority || 'medium',
        estimated_duration: suggestions.estimated_duration || 60,
        suggested_tags: suggestions.tags || []
      })
      
    } catch (error) {
      console.error('Error getting AI suggestions:', error)
      toast.error('Failed to get AI suggestions')
    } finally {
      setLoadingAI(false)
    }
  }

  const applyAISuggestions = () => {
    if (!aiSuggestions) return

    if (aiSuggestions.enhanced_description) {
      setValue('description', aiSuggestions.enhanced_description)
    }
    if (aiSuggestions.suggested_category) {
      setValue('category', aiSuggestions.suggested_category)
    }
    if (aiSuggestions.estimated_duration) {
      setValue('estimated_duration', aiSuggestions.estimated_duration)
    }
    if (aiSuggestions.suggested_tags?.length > 0) {
      setValue('tags_list', aiSuggestions.suggested_tags)
    }

    setAISuggestions(null)
    toast.success('AI suggestions applied!')
  }

  const onSubmit = async (data) => {
    try {
      const submitData = {
        ...data,
        deadline: data.deadline ? new Date(data.deadline).toISOString() : null,
        tags_list: Array.isArray(data.tags_list) ? data.tags_list : 
                   data.tags_list ? data.tags_list.split(',').map(t => t.trim()) : []
      }

      if (task) {
        await taskAPI.updateTask(task.id, submitData)
        toast.success('Task updated successfully!')
      } else {
        await taskAPI.createTask(submitData)
        toast.success('Task created successfully!')
      }

      onSuccess()
      onClose()
      reset()
    } catch (error) {
      console.error('Error saving task:', error)
      toast.error('Failed to save task')
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold">
            {task ? 'Edit Task' : 'Create New Task'}
          </h2>
          <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Task Title *
            </label>
            <input
              {...register('title', { required: 'Title is required' })}
              className="input"
              placeholder="Enter task title"
            />
            {errors.title && (
              <p className="text-sm text-danger-600 mt-1">{errors.title.message}</p>
            )}
          </div>

          <div>
            <div className="flex justify-between items-center mb-1">
              <label className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <button
                type="button"
                onClick={getAISuggestions}
                disabled={loadingAI}
                className="inline-flex items-center space-x-1 text-sm text-primary-600 hover:text-primary-700"
              >
                <Sparkles className={`h-4 w-4 ${loadingAI ? 'animate-spin' : ''}`} />
                <span>AI Enhance</span>
              </button>
            </div>
            <textarea
              {...register('description')}
              rows="3"
              className="input"
              placeholder="Describe your task"
            />
          </div>

          {aiSuggestions && (
            <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <h3 className="text-sm font-medium text-blue-900">AI Suggestions</h3>
                <button
                  type="button"
                  onClick={applyAISuggestions}
                  className="text-xs btn-primary py-1 px-2"
                >
                  Apply All
                </button>
              </div>
              
              {aiSuggestions.enhanced_description && (
                <div className="mb-2">
                  <p className="text-xs text-blue-700 font-medium">Enhanced Description:</p>
                  <p className="text-sm text-blue-800">{aiSuggestions.enhanced_description}</p>
                </div>
              )}
              
              <div className="grid grid-cols-2 gap-4 text-xs">
                {aiSuggestions.suggested_category && (
                  <div>
                    <span className="text-blue-700 font-medium">Category: </span>
                    <span className="text-blue-800">{aiSuggestions.suggested_category}</span>
                  </div>
                )}
                
                {aiSuggestions.estimated_duration && (
                  <div>
                    <span className="text-blue-700 font-medium">Duration: </span>
                    <span className="text-blue-800">{aiSuggestions.estimated_duration}min</span>
                  </div>
                )}
              </div>
              
              {aiSuggestions.suggested_tags?.length > 0 && (
                <div className="mt-2">
                  <p className="text-xs text-blue-700 font-medium mb-1">Suggested Tags:</p>
                  <div className="flex flex-wrap gap-1">
                    {aiSuggestions.suggested_tags.map((tag, index) => (
                      <span
                        key={index}
                        className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Category
              </label>
              <select {...register('category')} className="input">
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Estimated Duration (minutes)
              </label>
              <input
                {...register('estimated_duration', { min: 1 })}
                type="number"
                className="input"
                placeholder="60"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Deadline
            </label>
            <input
              {...register('deadline')}
              type="datetime-local"
              className="input"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Tags (comma separated)
            </label>
            <input
              {...register('tags_list')}
              className="input"
              placeholder="work, urgent, meeting"
            />
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="btn-primary"
            >
              {isSubmitting ? 'Saving...' : (task ? 'Update Task' : 'Create Task')}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}