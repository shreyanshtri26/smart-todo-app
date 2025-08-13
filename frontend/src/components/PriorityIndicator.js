import { AlertCircle, Circle, Minus, Zap } from 'lucide-react'

const priorityConfig = {
  low: {
    icon: Minus,
    className: 'priority-low',
    label: 'Low',
    score: 'Low Priority'
  },
  medium: {
    icon: Circle,
    className: 'priority-medium',
    label: 'Medium',
    score: 'Medium Priority'
  },
  high: {
    icon: AlertCircle,
    className: 'priority-high',
    label: 'High',
    score: 'High Priority'
  },
  urgent: {
    icon: Zap,
    className: 'priority-urgent',
    label: 'Urgent',
    score: 'Urgent!'
  }
}

export default function PriorityIndicator({ priority, score, showScore = false, size = 'sm' }) {
  const config = priorityConfig[priority] || priorityConfig.medium
  const Icon = config.icon
  
  const sizeClasses = {
    xs: 'h-3 w-3',
    sm: 'h-4 w-4',
    md: 'h-5 w-5',
    lg: 'h-6 w-6'
  }

  return (
    <div className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium border ${config.className}`}>
      <Icon className={sizeClasses[size]} />
      <span>{config.label}</span>
      {showScore && score && (
        <span className="ml-1 opacity-75">({(score * 100).toFixed(0)}%)</span>
      )}
    </div>
  )
}