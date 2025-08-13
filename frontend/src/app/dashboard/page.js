'use client'

import { useState, useEffect } from 'react'
import { Plus, Brain, TrendingUp, Clock, CheckCircle2 } from 'lucide-react'
import TaskList from '../../components/TaskList'
import TaskForm from '../../components/TaskForm'
import { taskAPI, contextAPI } from '../../services/api'
import toast from 'react-hot-toast'

export default function Dashboard() {
  const [showTaskForm, setShowTaskForm] = useState(false)
  const [analytics, setAnalytics] = useState(null)
  const [recentInsights, setRecentInsights] = useState([])
  const [aiSuggestions, setAISuggestions] = useState([])
  const [reprioritizing, setReprioritizing] = useState(false)

  useEffect(() => {
    fetchAnalytics()
    fetchRecentInsights()
    fetchAISuggestions()
  }, [])

  const fetchAnalytics = async () => {
    try {
      const response = await taskAPI.getAnalytics()
      setAnalytics(response.data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    }
  }

  const fetchRecentInsights = async () => {
    try {
      const response = await contextAPI.getRecentInsights(7)
      setRecentInsights(response.data.insights.slice(0, 3))
    } catch (error) {
      console.error('Error fetching insights:', error)
    }
  }

  const fetchAISuggestions = async () => {
    try {
      const response = await taskAPI.getAISuggestions()
      setAISuggestions(response.data.suggestions.slice(0, 3))
    } catch (error) {
      console.error('Error fetching AI suggestions:', error)
    }
  }

  const handleReprioritize = async () => {
    try {
      setReprioritizing(true)
      await taskAPI.reprioritizeTasks()
      toast.success('Tasks reprioritized successfully!')
      fetchAnalytics()
    } catch (error) {
      console.error('Error reprioritizing tasks:', error)
      toast.error('Failed to reprioritize tasks')
    } finally {
      setReprioritizing(false)
    }
  }

  const createTaskFromSuggestion = async (suggestion) => {
    try {
      await taskAPI.createTask({
        title: suggestion.title,
        description: suggestion.description,
        priority: suggestion.priority,
      })
      toast.success('Task created from AI suggestion!')
      fetchAnalytics()
      fetchAISuggestions()
    } catch (error) {
      console.error('Error creating task from suggestion:', error)
      toast.error('Failed to create task')
    }
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">AI-powered task management overview</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={handleReprioritize}
            disabled={reprioritizing}
            className="btn-secondary"
          >
            <Brain className={`h-4 w-4 mr-2 ${reprioritizing ? 'animate-spin' : ''}`} />
            {reprioritizing ? 'Reprioritizing...' : 'AI Reprioritize'}
          </button>
          <button
            onClick={() => setShowTaskForm(true)}
            className="btn-primary"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Task
          </button>
        </div>
      </div>

      {/* Analytics Cards */}
      {analytics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle2 className="h-8 w-8 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Tasks</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {analytics.total_tasks}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-8 w-8 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Pending</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {analytics.pending_tasks}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-8 w-8 text-success-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Completion Rate</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {analytics.completion_rate.toFixed(1)}%
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-8 w-8 text-danger-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Overdue</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {analytics.overdue_tasks}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Tasks */}
        <div className="lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold">Recent Tasks</h2>
          </div>
          <TaskList 
            filters={{ limit: 10 }} 
            onTaskUpdate={fetchAnalytics}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* AI Suggestions */}
          {aiSuggestions.length > 0 && (
            <div className="card p-6">
              <div className="flex items-center space-x-2 mb-4">
                <Brain className="h-5 w-5 text-primary-600" />
                <h3 className="text-lg font-semibold">AI Suggestions</h3>
              </div>
              <div className="space-y-3">
                {aiSuggestions.map((suggestion, index) => (
                  <div key={index} className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-3">
                    <h4 className="font-medium text-sm text-gray-900 mb-1">
                      {suggestion.title}
                    </h4>
                    <p className="text-xs text-gray-600 mb-2">
                      {suggestion.description}
                    </p>
                    <div className="flex justify-between items-center">
                      <span className={`text-xs px-2 py-1 rounded priority-${suggestion.priority}`}>
                        {suggestion.priority}
                      </span>
                      <button
                        onClick={() => createTaskFromSuggestion(suggestion)}
                        className="text-xs btn-primary py-1 px-2"
                      >
                        Create Task
                      </button>
                    </div>
                    {suggestion.reasoning && (
                      <p className="text-xs text-gray-500 mt-2 italic">
                        {suggestion.reasoning}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Recent Insights */}
          {recentInsights.length > 0 && (
            <div className="card p-6">
              <h3 className="text-lg font-semibold mb-4">Recent Insights</h3>
              <div className="space-y-3">
                {recentInsights.map((insight) => (
                  <div key={insight.id} className="border-l-4 border-primary-500 pl-3">
                    <div className="flex items-center space-x-2 mb-1">
                      <span className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                        {insight.source_type}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        insight.sentiment === 'positive' ? 'bg-green-100 text-green-800' :
                        insight.sentiment === 'negative' ? 'bg-red-100 text-red-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {insight.sentiment}
                      </span>
                    </div>
                    <p className="text-sm text-gray-700">{insight.insights}</p>
                    {insight.urgency_indicators.length > 0 && (
                      <div className="mt-1">
                        <p className="text-xs text-orange-600 font-medium">
                          Urgency: {insight.urgency_indicators.join(', ')}
                        </p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <TaskForm
        isOpen={showTaskForm}
        onClose={() => setShowTaskForm(false)}
        onSuccess={() => {
          fetchAnalytics()
          fetchAISuggestions()
        }}
      />
    </div>
  )
}