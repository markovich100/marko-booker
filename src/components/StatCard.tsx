import React from 'react'

interface StatCardProps {
  title: string
  value: string | number
  subtitle?: string
  icon: React.ReactNode
  color?: 'purple' | 'cyan' | 'pink' | 'green'
}

const colorMap = {
  purple: {
    bg: 'bg-purple-600/10',
    border: 'border-purple-500/20',
    icon: 'text-purple-400',
    value: 'text-purple-300',
    glow: 'shadow-neon-purple',
  },
  cyan: {
    bg: 'bg-cyan-600/10',
    border: 'border-cyan-500/20',
    icon: 'text-cyan-400',
    value: 'text-cyan-300',
    glow: 'shadow-neon-cyan',
  },
  pink: {
    bg: 'bg-pink-600/10',
    border: 'border-pink-500/20',
    icon: 'text-pink-400',
    value: 'text-pink-300',
    glow: '',
  },
  green: {
    bg: 'bg-emerald-600/10',
    border: 'border-emerald-500/20',
    icon: 'text-emerald-400',
    value: 'text-emerald-300',
    glow: '',
  },
}

export default function StatCard({ title, value, subtitle, icon, color = 'purple' }: StatCardProps) {
  const c = colorMap[color]
  return (
    <div className={`rounded-xl border p-5 ${c.bg} ${c.border} ${c.glow}`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-gray-500 uppercase tracking-wider font-medium">{title}</p>
          <p className={`text-3xl font-bold mt-1 ${c.value}`}>{value}</p>
          {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
        </div>
        <div className={`p-2.5 rounded-lg ${c.bg} ${c.icon}`}>{icon}</div>
      </div>
    </div>
  )
}
