import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from 'recharts'
import type { WeeklyAnalysis } from '../types'

interface Props {
  weeks: WeeklyAnalysis[]
}

const COLORS = {
  cumple: '#22c55e',
  alerta: '#f59e0b',
  incumple: '#ef4444',
}

export function WeeklyAnalysisSection({ weeks }: Props) {
  const chartData = weeks.map((w) => ({
    name: `S${w.semanaNum}`,
    label: `${w.fechaInicio} – ${w.fechaFin}`,
    horas: parseFloat((w.horasTotalesMinutos / 60).toFixed(1)),
    meta: parseFloat((w.metaMinutos / 60).toFixed(1)),
    cumple: w.cumple,
  }))

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        📊 Análisis Semanal de Horas
      </h3>

      {/* Chart */}
      <div className="h-72 mb-6">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={chartData}
            barCategoryGap="20%"
            margin={{ top: 5, right: 20, left: 0, bottom: 5 }}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
            <YAxis
              tick={{ fontSize: 12 }}
              label={{
                value: 'Horas',
                angle: -90,
                position: 'insideLeft',
                style: { fontSize: 12 },
              }}
            />
            <Tooltip
              formatter={(value: number, name: string) => [
                `${value}h`,
                name === 'meta' ? 'Meta' : 'Trabajadas',
              ]}
              labelFormatter={(label: string) => {
                const item = chartData.find((d) => d.name === label)
                return item ? `Semana ${label} (${item.label})` : label
              }}
            />
            <Legend />
            <Bar
              dataKey="meta"
              name="Meta"
              fill="#cbd5e1"
              radius={[4, 4, 0, 0]}
            />
            <Bar
              dataKey="horas"
              name="Horas trabajadas"
              radius={[4, 4, 0, 0]}
            >
              {chartData.map((entry, index) => (
                <Cell key={index} fill={COLORS[entry.cumple]} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b-2 border-gray-200 text-left">
              <th className="py-2 px-3">Semana</th>
              <th className="py-2 px-3">Período</th>
              <th className="py-2 px-3 text-center">Días Trab.</th>
              <th className="py-2 px-3 text-center">Horas</th>
              <th className="py-2 px-3 text-center">Meta</th>
              <th className="py-2 px-3 text-center">Diferencia</th>
              <th className="py-2 px-3 text-center">Estado</th>
            </tr>
          </thead>
          <tbody>
            {weeks.map((w) => (
              <tr
                key={w.semanaNum}
                className="border-b border-gray-100 hover:bg-gray-50"
              >
                <td className="py-2 px-3 font-medium">
                  Semana {w.semanaNum}
                </td>
                <td className="py-2 px-3 text-gray-500">
                  {w.fechaInicio} – {w.fechaFin}
                </td>
                <td className="py-2 px-3 text-center">
                  {w.diasTrabajados}/{w.diasLaborales}
                </td>
                <td className="py-2 px-3 text-center font-mono">
                  {w.horasTotalesStr}
                </td>
                <td className="py-2 px-3 text-center font-mono text-gray-400">
                  {w.metaStr}
                </td>
                <td
                  className={`py-2 px-3 text-center font-mono font-medium ${
                    w.diferencia >= 0 ? 'text-green-600' : 'text-red-600'
                  }`}
                >
                  {w.diferenciaStr}
                </td>
                <td className="py-2 px-3 text-center text-lg">
                  {w.cumple === 'cumple'
                    ? '✅'
                    : w.cumple === 'alerta'
                      ? '⚠️'
                      : '❌'}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
