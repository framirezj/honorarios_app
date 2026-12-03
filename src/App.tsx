import { useState } from 'react'
import { FileUpload } from './components/FileUpload'
import { Dashboard } from './components/Dashboard'
import type { AnalysisResult } from './types'

function App() {
  const [result, setResult] = useState<AnalysisResult | null>(null)

  return (
    <>
      {result ? (
        <Dashboard result={result} onReset={() => setResult(null)} />
      ) : (
        <FileUpload onAnalyze={setResult} />
      )}
    </>
  )
}

export default App
