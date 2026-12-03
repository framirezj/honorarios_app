import type { Warning } from '../types'

interface Props {
  warnings: Warning[]
}

export function WarningsList({ warnings }: Props) {
  const errors = warnings.filter((w) => w.severidad === 'error')
  const warns = warnings.filter((w) => w.severidad === 'warning')

  // Split warnings by type
  const marcajeWarns = warns.filter(
    (w) => w.tipo === 'marcaje_entrada' || w.tipo === 'marcaje_salida',
  )
  const horasWarns = warns.filter((w) => w.tipo === 'horas_insuficientes')

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">
        ⚠️ Advertencias ({warnings.length})
      </h3>

      {warnings.length === 0 ? (
        <p className="text-green-600 font-medium">
          ✅ No se encontraron advertencias. ¡Todo en orden!
        </p>
      ) : (
        <div className="space-y-5">
          {/* Inasistencias */}
          {errors.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-red-700 mb-2 flex items-center gap-1">
                🔴 Inasistencias ({errors.length})
              </h4>
              <ul className="space-y-1">
                {errors.map((w, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 p-2.5 bg-red-50 rounded-lg text-sm text-red-700 border border-red-100"
                  >
                    <span className="shrink-0">❌</span>
                    <span>{w.mensaje}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Marcajes incompletos */}
          {marcajeWarns.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-amber-700 mb-2 flex items-center gap-1">
                🟡 Marcajes Incompletos ({marcajeWarns.length})
              </h4>
              <ul className="space-y-1">
                {marcajeWarns.map((w, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 p-2.5 bg-amber-50 rounded-lg text-sm text-amber-700 border border-amber-100"
                  >
                    <span className="shrink-0">⚠️</span>
                    <span>{w.mensaje}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Horas insuficientes */}
          {horasWarns.length > 0 && (
            <div>
              <h4 className="text-sm font-semibold text-orange-700 mb-2 flex items-center gap-1">
                🟠 Horas Insuficientes ({horasWarns.length})
              </h4>
              <ul className="space-y-1">
                {horasWarns.map((w, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-2 p-2.5 bg-orange-50 rounded-lg text-sm text-orange-700 border border-orange-100"
                  >
                    <span className="shrink-0">⏱️</span>
                    <span>{w.mensaje}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
