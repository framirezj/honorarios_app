import type { ReactNode } from 'react'

interface Props {
  icon: string
  title: string
  borderColor: string
  children: ReactNode
}

export function SummaryCard({ icon, title, borderColor, children }: Props) {
  return (
    <div className={`bg-white rounded-xl shadow-md p-5 border-l-4 ${borderColor}`}>
      <div className="flex items-center gap-2 mb-3">
        <span className="text-xl">{icon}</span>
        <h3 className="text-base font-semibold text-gray-800">{title}</h3>
      </div>
      <div className="space-y-1 text-sm text-gray-600">{children}</div>
    </div>
  )
}
