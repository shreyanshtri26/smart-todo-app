'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { MessageSquare, Mail, FileText, Calendar, Sparkles } from 'lucide-react'
import { contextAPI } from '../services/api'
import toast from 'react-hot-toast'

const sourceTypes = [
  { value: 'whatsapp', label: 'WhatsApp', icon: MessageSquare },
  { value: 'email', label: 'Email', icon: Mail },
  { value: 'notes', label: 'Notes', icon: FileText },
  { value: 'calendar', label: 'Calendar', icon: Calendar },
  { value: 'other', label: 'Other', icon: FileText },
]

export default function ContextInput({ onSuccess = () => {} }) {
  const [processing, setProcessing] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
    watch
  } = useForm({
    defaultValues: {
      source_type: 'notes',
      content: '',
    }
  })

  const selectedType = watch('source_type')
  const selectedTypeConfig = sourceTypes.find(type => type.value === selectedType)

  const onSubmit = async (data) => {
    try {
      setProcessing(true)
      await contextAPI.createContext(data)
      toast.success('Context added successfully! AI analysis in progress...')
      reset()
      onSuccess()
    } catch (error) {
      console.error('Error adding context:', error)
      toast.error('Failed to add context')
    } finally {
      setProcessing(false)
    }
  }

  return (
    <div className="card p-6">
      <div className="flex items-center space-x-2 mb-4">
        <Sparkles className="h-5 w-5 text-primary-600" />
        <h2 className="text-lg font-semibold">Add Daily Context</h2>
      </div>
      
      <p className="text-sm text-gray-600 mb-6">
        Share your messages, emails, or notes to help AI understand your priorities and suggest better task management.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Source Type
          </label>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
            {sourceTypes.map((type) => {
              const Icon = type.icon
              return (
                <label
                  key={type.value}
                  className={`flex items-center justify-center p-3 rounded-lg border cursor-pointer transition-colors ${
                    selectedType === type.value
                      ? 'border-primary-500 bg-primary-50 text-primary-700'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <input
                    {...register('source_type', { required: true })}
                    type="radio"
                    value={type.value}
                    className="sr-only"
                  />
                  <Icon className="h-5 w-5 mr-2" />
                  <span className="text-sm font-medium">{type.label}</span>
                </label>
              )
            })}
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Content *
          </label>
          <textarea
            {...register('content', { required: 'Content is required' })}
            rows="6"
            className="input"
            placeholder={`Paste your ${selectedTypeConfig?.label.toLowerCase()} content here...

Examples:
- WhatsApp: "Hey, can we move tomorrow's meeting to 3 PM? I have a doctor's appointment at 1."
- Email: Subject and body of important emails
- Notes: Meeting notes, thoughts, reminders
- Calendar: Event details, invitations, schedule changes`}
          />
          {errors.content && (
            <p className="text-sm text-danger-600 mt-1">{errors.content.message}</p>
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={isSubmitting || processing}
            className="btn-primary"
          >
            {isSubmitting || processing ? (
              <>
                <Sparkles className="h-4 w-4 mr-2 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4 mr-2" />
                Add Context
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}