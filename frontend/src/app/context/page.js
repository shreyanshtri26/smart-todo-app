'use client'

import { useState, useEffect } from 'react'
import { format } from 'date-fns'
import { MessageSquare, Mail, FileText, Calendar, Trash2, Eye } from 'lucide-react'
import ContextInput from '../../components/ContextInput'
import { contextAPI } from '../../services/api'
import toast from 'react-hot-toast'

const sourceIcons = {
  whatsapp: MessageSquare,
  email: Mail,
  notes: FileText,
  calendar: Calendar,
  other: FileText
}

export default function ContextPage() {
  const [contexts, setContexts] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedContext, setSelectedContext] = useState(null)
  const [showDetails, setShowDetails] = useState(false)

  useEffect(() => {
    fetchContexts()
  }, [])

  const fetchContexts = async () => {
    try {
      setLoading(true)
      const response = await contextAPI.getAllContexts()
      setContexts(response.data.results || response.data)
    } catch (error) {
      console.error('Error fetching contexts:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this context entry?')) return

    try {
      await contextAPI.deleteContext(id)
      toast.success('Context deleted successfully')
      fetchContexts()
    } catch (error) {
      console.error('Error deleting context:', error)
      toast.error('Failed to delete context')
    }
  }

  const handleViewDetails = (context) => {
    setSelectedContext(context)
    setShowDetails(true)
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Daily Context</h1>
        <p className="text-gray-600">
          Add your daily communications to help AI understand your priorities
        </p>
      </div>

      {/* Context Input */}
      <ContextInput onSuccess={fetchContexts} />

      {/* Context History */}
      <div>
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Context History</h2>
        
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card p-4 animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        ) : contexts.length === 0 ? (
          <div className="text-center py-12">
            <MessageSquare className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">No context entries yet</p>
            <p className="text-sm text-gray-400 mt-1">
              Start by adding your daily messages, emails, or notes above
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {contexts.map((context) => {
              const SourceIcon = sourceIcons[context.source_type] || FileText
              return (
                <div key={context.id} className="card p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <div className="flex-shrink-0">
                        <SourceIcon className="h-5 w-5 text-gray-500 mt-1" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-2">
                          <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                            {context.source_type}
                          </span>
                          {context.sentiment && (
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              context.sentiment === 'positive' ? 'bg-green-100 text-green-800' :
                              context.sentiment === 'negative' ? 'bg-red-100 text-red-800' :
                              'bg-gray-100 text-gray-800'
                            }`}>
                              {context.sentiment}
                            </span>
                          )}
                          <span className="text-xs text-gray-500">
                            {format(new Date(context.created_at), 'MMM dd, yyyy HH:mm')}
                          </span>
                        </div>
                        
                        <p className="text-sm text-gray-900 mb-2 line-clamp-3">
                          {context.content}
                        </p>

                        {context.processed_insights && (
                          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-2">
                            <p className="text-xs text-blue-800 font-medium mb-1">AI Insights:</p>
                            <p className="text-sm text-blue-700">{context.processed_insights}</p>
                          </div>
                        )}

                        {context.extracted_tasks && context.extracted_tasks.length > 0 && (
                          <div className="mb-2">
                            <p className="text-xs text-gray-600 font-medium mb-1">Extracted Tasks:</p>
                            <div className="flex flex-wrap gap-1">
                              {context.extracted_tasks.slice(0, 3).map((task, index) => (
                                <span
                                  key={index}
                                  className="inline-block bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded"
                                >
                                  {typeof task === 'string' ? task : task.title || task}
                                </span>
                              ))}
                              {context.extracted_tasks.length > 3 && (
                                <span className="text-xs text-gray-500">
                                  +{context.extracted_tasks.length - 3} more
                                </span>
                              )}
                            </div>
                          </div>
                        )}

                        {context.urgency_indicators && context.urgency_indicators.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {context.urgency_indicators.map((indicator, index) => (
                              <span
                                key={index}
                                className="inline-block bg-red-100 text-red-800 text-xs px-2 py-1 rounded"
                              >
                                {indicator}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2 ml-4">
                      <button
                        onClick={() => handleViewDetails(context)}
                        className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-gray-600"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(context.id)}
                        className="p-1 hover:bg-gray-100 rounded text-gray-400 hover:text-red-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>

      {/* Context Details Modal */}
      {showDetails && selectedContext && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold">Context Details</h2>
              <button 
                onClick={() => setShowDetails(false)}
                className="p-2 hover:bg-gray-100 rounded-lg"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-900 mb-2">Source Information</h3>
                <div className="flex items-center space-x-2 mb-2">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-gray-100 text-gray-800">
                    {selectedContext.source_type}
                  </span>
                  {selectedContext.sentiment && (
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                      selectedContext.sentiment === 'positive' ? 'bg-green-100 text-green-800' :
                      selectedContext.sentiment === 'negative' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      Sentiment: {selectedContext.sentiment}
                    </span>
                  )}
                </div>
                <p className="text-sm text-gray-600">
                  Added: {format(new Date(selectedContext.created_at), 'MMMM dd, yyyy HH:mm')}
                </p>
                {selectedContext.processed_at && (
                  <p className="text-sm text-gray-600">
                    Processed: {format(new Date(selectedContext.processed_at), 'MMMM dd, yyyy HH:mm')}
                  </p>
                )}
              </div>

              <div>
                <h3 className="font-medium text-gray-900 mb-2">Original Content</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-sm text-gray-700 whitespace-pre-wrap">
                    {selectedContext.content}
                  </p>
                </div>
              </div>

              {selectedContext.processed_insights && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">AI Analysis</h3>
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <p className="text-sm text-blue-700">{selectedContext.processed_insights}</p>
                  </div>
                </div>
              )}

              {selectedContext.extracted_tasks && selectedContext.extracted_tasks.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Extracted Tasks</h3>
                  <div className="space-y-2">
                    {selectedContext.extracted_tasks.map((task, index) => (
                      <div key={index} className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
                        <p className="text-sm text-yellow-800">
                          {typeof task === 'string' ? task : JSON.stringify(task)}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedContext.urgency_indicators && selectedContext.urgency_indicators.length > 0 && (
                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Urgency Indicators</h3>
                  <div className="flex flex-wrap gap-2">
                    {selectedContext.urgency_indicators.map((indicator, index) => (
                      <span
                        key={index}
                        className="inline-block bg-red-100 text-red-800 text-sm px-3 py-1 rounded-full"
                      >
                        {indicator}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}