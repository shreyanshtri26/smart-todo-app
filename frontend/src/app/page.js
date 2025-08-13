'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Brain, CheckSquare, Zap, MessageSquare } from 'lucide-react'
import Link from 'next/link'

export default function HomePage() {
  const router = useRouter()

  useEffect(() => {
    // Redirect to dashboard for now (in a real app, check auth status)
    router.push('/dashboard')
  }, [router])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex justify-center items-center space-x-3 mb-6">
            <Brain className="h-12 w-12 text-primary-600" />
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900">
              Smart Todo
            </h1>
          </div>
          <p className="text-xl md:text-2xl text-gray-600 mb-8 max-w-3xl mx-auto">
            AI-powered task management that understands your context and helps you prioritize what matters most
          </p>
          <div className="flex justify-center space-x-4">
            <Link href="/dashboard" className="btn-primary text-lg px-8 py-3">
              Get Started
            </Link>
            <Link href="/tasks" className="btn-secondary text-lg px-8 py-3">
              View Tasks
            </Link>
          </div>
        </div>

        {/* Features */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="card p-8 text-center">
            <div className="flex justify-center mb-4">
              <Zap className="h-12 w-12 text-yellow-500" />
            </div>
            <h3 className="text-xl font-semibold mb-3">AI Prioritization</h3>
            <p className="text-gray-600">
              Automatically prioritize tasks based on context, deadlines, and importance using advanced AI analysis
            </p>
          </div>

          <div className="card p-8 text-center">
            <div className="flex justify-center mb-4">
              <MessageSquare className="h-12 w-12 text-blue-500" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Context Awareness</h3>
            <p className="text-gray-600">
              Add your daily communications and let AI understand your schedule and priorities for better task suggestions
            </p>
          </div>

          <div className="card p-8 text-center">
            <div className="flex justify-center mb-4">
              <CheckSquare className="h-12 w-12 text-green-500" />
            </div>
            <h3 className="text-xl font-semibold mb-3">Smart Management</h3>
            <p className="text-gray-600">
              Get intelligent deadline suggestions, category recommendations, and enhanced task descriptions
            </p>
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center mt-16 bg-primary-600 text-white rounded-2xl p-12">
          <h2 className="text-3xl font-bold mb-4">Ready to get organized?</h2>
          <p className="text-xl mb-8 opacity-90">
            Start managing your tasks smarter with AI-powered insights
          </p>
          <Link href="/dashboard" className="bg-white text-primary-600 px-8 py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors">
            Start Now - It's Free
          </Link>
        </div>
      </div>
    </div>
  )
}