import type { AnalysisResult } from '../types'
import { SummaryCard } from './SummaryCard'
import { WeeklyAnalysisSection } from './WeeklyAnalysis'
import { DailyTable } from './DailyTable'
import { WarningsList } from './WarningsList'
import { ExportButton } from './ExportButton'
import { formatCLP } from '../utils/dateUtils'

interface Props {
  result: AnalysisResult
  onReset: () => void
}

export function Dashboard({ result, onReset }: Props) {
  const r = result

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              📊 Análisis de Asistencia
            </h1>
            <p className="text-gray-500">
              {r.metadata.nombre} — {r.metadata.fechaDesde} al{' '}
              {r.metadata.fechaHasta}
            </p>
          </div>
          <div className="flex gap-3">
            <ExportButton
              targetId="dashboard-content"
              filename={`analisis_${r.metadata.rut || 'reporte'}`}
            />
            <button
              onClick={onReset}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
            >
              🔄 Nuevo análisis
            </button>
          </div>
        </div>

        <div id="dashboard-content" className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <SummaryCard
              icon="👤"
              title="Colaborador"
              borderColor="border-blue-500"
            >
              <p>
                <strong>Nombre:</strong> {r.metadata.nombre}
              </p>
              <p>
                <strong>RUT:</strong> {r.metadata.rut}
              </p>
              <p>
                <strong>Período:</strong> {r.metadata.fechaDesde} -{' '}
                {r.metadata.fechaHasta}
              </p>
              {r.metadata.departamento !== 'No disponible' && (
                <p>
                  <strong>Depto:</strong> {r.metadata.departamento}
                </p>
              )}
            </SummaryCard>

            <SummaryCard
              icon="📅"
              title="Asistencia"
              borderColor="border-green-500"
            >
              <p>
                <strong>Días laborales:</strong> {r.diasLaborales}
              </p>
              <p>
                <strong>Días trabajados:</strong> {r.diasTrabajados}
              </p>
              <p>
                <strong>Permisos c/goce:</strong> {r.diasPermiso}
              </p>
              <p>
                <strong>Feriados:</strong> {r.diasFeriado}
              </p>
              <p
                className={
                  r.diasInasistencia > 0 ? 'text-red-600 font-semibold' : ''
                }
              >
                <strong>Inasistencias:</strong> {r.diasInasistencia}
              </p>
            </SummaryCard>

            <SummaryCard
              icon="💰"
              title="Cálculo de Pago"
              borderColor="border-emerald-500"
            >
              <p>
                <strong>Monto contrato:</strong> {formatCLP(r.montoContrato)}
              </p>
              <p>
                <strong>Valor día:</strong> {formatCLP(r.valorDia)}{' '}
                <span className="text-xs text-gray-400">(÷30)</span>
              </p>
              <p
                className={
                  r.totalDescuento > 0 ? 'text-red-600 font-semibold' : ''
                }
              >
                <strong>Descuento:</strong> {formatCLP(r.totalDescuento)}
                {r.diasInasistencia > 0 &&
                  ` (${r.diasInasistencia} día${r.diasInasistencia > 1 ? 's' : ''})`}
              </p>
              <div className="border-t border-gray-200 pt-2 mt-2">
                <p className="text-lg font-bold text-emerald-700">
                  Total: {formatCLP(r.totalAPagar)}
                </p>
              </div>
            </SummaryCard>

            <SummaryCard
              icon="⚠️"
              title="Advertencias"
              borderColor={
                r.advertencias.length > 0
                  ? 'border-amber-500'
                  : 'border-green-500'
              }
            >
              <p className="text-3xl font-bold text-gray-800">
                {r.advertencias.length}
              </p>
              <p className="text-xs text-gray-500">
                {r.advertencias.filter((w) => w.severidad === 'error').length}{' '}
                críticas ·{' '}
                {r.advertencias.filter((w) => w.severidad === 'warning').length}{' '}
                alertas
              </p>
              {r.diasMarcajeIncompleto > 0 && (
                <p className="text-amber-600 text-xs mt-1">
                  {r.diasMarcajeIncompleto} día(s) con marcaje incompleto
                </p>
              )}
            </SummaryCard>
          </div>

          {/* Weekly Analysis */}
          <WeeklyAnalysisSection weeks={r.analisisSemanal} />

          {/* Warnings */}
          <WarningsList warnings={r.advertencias} />

          {/* Daily Table */}
          <DailyTable records={r.registrosDiarios} />
        </div>
      </div>
    </div>
  )
}
