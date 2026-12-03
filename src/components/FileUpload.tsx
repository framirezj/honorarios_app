import { useState, useCallback, useRef } from 'react'
import { parseExcelFile } from '../services/excelParser'
import { analyzeReport } from '../services/analyzer'
import type { AnalysisResult } from '../types'

interface Props {
  onAnalyze: (result: AnalysisResult) => void
}

export function FileUpload({ onAnalyze }: Props) {
  const [file, setFile] = useState<File | null>(null)
  const [monto, setMonto] = useState('')
  const [error, setError] = useState('')
  const [isDragging, setIsDragging] = useState(false)
  const [isProcessing, setIsProcessing] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const droppedFile = e.dataTransfer.files[0]
    if (
      droppedFile &&
      (droppedFile.name.endsWith('.xlsx') || droppedFile.name.endsWith('.xls'))
    ) {
      setFile(droppedFile)
      setError('')
    } else {
      setError('Por favor sube un archivo Excel (.xlsx o .xls)')
    }
  }, [])

  const handleFileChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selected = e.target.files?.[0]
      if (selected) {
        setFile(selected)
        setError('')
      }
    },
    [],
  )

  const formatMontoInput = (value: string) => {
    const numbers = value.replace(/\D/g, '')
    if (!numbers) return ''
    return new Intl.NumberFormat('es-CL').format(parseInt(numbers, 10))
  }

  const handleAnalyze = useCallback(async () => {
    if (!file) {
      setError('Por favor selecciona un archivo')
      return
    }

    const montoNum = parseInt(monto.replace(/\D/g, ''), 10)
    if (!montoNum || montoNum <= 0) {
      setError('Por favor ingresa un monto válido')
      return
    }

    setIsProcessing(true)
    setError('')

    try {
      const buffer = await file.arrayBuffer()
      const { metadata, records } = parseExcelFile(buffer)
      const result = analyzeReport(metadata, records, montoNum)
      onAnalyze(result)
    } catch (err) {
      setError(
        `Error al procesar el archivo: ${err instanceof Error ? err.message : 'Error desconocido'}`,
      )
    } finally {
      setIsProcessing(false)
    }
  }, [file, monto, onAnalyze])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-xl p-8 max-w-lg w-full">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            📊 Analizador de Asistencia
          </h1>
          <p className="text-gray-500">
            Sube tu reporte de asistencia y obtén un análisis completo
          </p>
        </div>

        {/* Drop zone */}
        <div
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-colors mb-6 ${
            isDragging
              ? 'border-blue-500 bg-blue-50'
              : file
                ? 'border-green-500 bg-green-50'
                : 'border-gray-300 hover:border-blue-400 hover:bg-blue-50/30'
          }`}
          onDragOver={(e) => {
            e.preventDefault()
            setIsDragging(true)
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls"
            className="hidden"
            onChange={handleFileChange}
          />
          {file ? (
            <div>
              <span className="text-4xl block mb-2">✅</span>
              <p className="text-green-700 font-medium">{file.name}</p>
              <p className="text-sm text-green-600 mt-1">
                Haz clic para cambiar archivo
              </p>
            </div>
          ) : (
            <div>
              <span className="text-4xl block mb-2">📂</span>
              <p className="text-gray-600 font-medium">
                Arrastra tu archivo Excel aquí
              </p>
              <p className="text-sm text-gray-400 mt-1">
                o haz clic para seleccionar (.xlsx, .xls)
              </p>
            </div>
          )}
        </div>

        {/* Monto input */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            💰 Monto mensual del contrato (CLP)
          </label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500 font-medium">
              $
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={monto}
              onChange={(e) => setMonto(formatMontoInput(e.target.value))}
              placeholder="1.000.000"
              className="w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg outline-none transition-shadow"
            />
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
            ❌ {error}
          </div>
        )}

        {/* Button */}
        <button
          onClick={handleAnalyze}
          disabled={isProcessing}
          className="w-full py-3 bg-blue-600 text-white rounded-lg font-semibold text-lg hover:bg-blue-700 disabled:bg-blue-300 disabled:cursor-not-allowed transition-colors shadow-md"
        >
          {isProcessing ? '⏳ Procesando...' : '🔍 Analizar Reporte'}
        </button>

        <p className="text-center text-xs text-gray-400 mt-4">
          🔒 Tus datos se procesan localmente en tu navegador. No se envía nada
          a ningún servidor.
        </p>
      </div>
    </div>
  )
}
