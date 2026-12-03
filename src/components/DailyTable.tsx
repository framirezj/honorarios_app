import type { DailyRecord } from '../types'

interface Props {
  records: DailyRecord[]
}

const statusConfig: Record<
  DailyRecord['estado'],
  { label: string; bg: string; text: string; icon: string }
> = {
  trabajado: {
    label: 'Trabajado',
    bg: 'bg-green-50',
    text: 'text-green-700',
    icon: '✅',
  },
  inasistencia: {
    label: 'Inasistencia',
    bg: 'bg-red-50',
    text: 'text-red-700',
    icon: '❌',
  },
  marcaje_incompleto: {
    label: 'Marcaje incompleto',
    bg: 'bg-amber-50',
    text: 'text-amber-700',
    icon: '⚠️',
  },
  permiso: {
    label: 'Permiso c/goce',
    bg: 'bg-blue-50',
    text: 'text-blue-700',
    icon: '📋',
  },
  feriado: {
    label: 'Feriado',
    bg: 'bg-purple-50',
    text: 'text-purple-700',
    icon: '🎉',
  },
  libre: {
    label: 'Libre',
    bg: 'bg-gray-50',
    text: 'text-gray-500',
    icon: '🔘',
  },
}

export function DailyTable({ records }: Props) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        📅 Detalle Diario
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-gray-200 text-left">
              <th className="py-2 px-3">Fecha</th>
              <th className="py-2 px-3">Día</th>
              <th className="py-2 px-3">Tipo</th>
              <th className="py-2 px-3">Entrada</th>
              <th className="py-2 px-3">Salida</th>
              <th className="py-2 px-3">Horas</th>
              <th className="py-2 px-3">Estado</th>
            </tr>
          </thead>
          <tbody>
            {records.map((r, i) => {
              const cfg = statusConfig[r.estado]
              return (
                <tr
                  key={i}
                  className={`border-b border-gray-100 ${cfg.bg} hover:brightness-95 transition-all`}
                >
                  <td className="py-2 px-3 font-mono text-gray-700">
                    {r.fechaStr}
                  </td>
                  <td className="py-2 px-3">{r.diaSemana}</td>
                  <td className="py-2 px-3 text-gray-500">{r.tipoDia}</td>
                  <td className="py-2 px-3 font-mono">
                    {r.entrada || <span className="text-gray-300">—</span>}
                  </td>
                  <td className="py-2 px-3 font-mono">
                    {r.salida || <span className="text-gray-300">—</span>}
                  </td>
                  <td className="py-2 px-3 font-mono">
                    {r.totalHorasMinutos > 0 ? (
                      r.totalHorasStr
                    ) : (
                      <span className="text-gray-300">—</span>
                    )}
                  </td>
                  <td className="py-2 px-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium ${cfg.text} ${cfg.bg} border border-current/10`}
                    >
                      {cfg.icon} {cfg.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
