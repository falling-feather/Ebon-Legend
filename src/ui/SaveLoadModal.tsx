import { useMemo, useState } from 'react'
import type { Engine } from '../game/engine/Engine'
import './saveLoadModal.css'
import { t } from '../i18n/i18n'

export function SaveLoadModal(props: {
  engine: Engine
  onClose: () => void
}) {
  const { engine, onClose } = props
  const [mode, setMode] = useState<'export' | 'import'>('export')
  const [code, setCode] = useState('')
  const [error, setError] = useState<string | null>(null)

  const exportCode = useMemo(() => engine.exportSaveCode(), [engine])
  const resolvedCode = mode === 'export' ? exportCode : code
  const switchMode = (next: 'export' | 'import') => {
    setError(null)
    setMode(next)
  }

  const copyToClipboard = async () => {
    try {
      await navigator.clipboard.writeText(resolvedCode)
      setError(null)
    } catch {
      setError('复制失败：请手动全选复制。')
    }
  }

  const onImport = () => {
    setError(null)
    const result = engine.importSaveCode(code)
    if (!result.ok) {
      setError(result.error)
      return
    }
    setError(null)
    onClose()
  }

  return (
    <div className="modalOverlay" role="dialog" aria-modal="true" aria-label={t('aria.saveLoad')}>
      <div className="modal">
        <div className="modalHeader">
          <div className="modalTitle">{t('modal.exportImport')}</div>
          <button className="modalClose" onClick={onClose} aria-label={t('aria.close')}>
            ×
          </button>
        </div>

        <div className="modalTabs">
          <button
            className={mode === 'export' ? 'tabBtn active' : 'tabBtn'}
            onClick={() => switchMode('export')}
          >
            {t('modal.export')}
          </button>
          <button
            className={mode === 'import' ? 'tabBtn active' : 'tabBtn'}
            onClick={() => switchMode('import')}
          >
            {t('modal.import')}
          </button>
        </div>

        <div className="modalBody">
          <textarea
            className="codeArea"
            value={resolvedCode}
            readOnly={mode === 'export'}
            onChange={(e) => setCode(e.target.value)}
          />

          {error ? <div className="errorText">{error}</div> : null}
        </div>

        <div className="modalFooter">
          {mode === 'export' ? (
            <>
              <button className="actionBtn" onClick={copyToClipboard}>
                {t('modal.copy')}
              </button>
              <button className="actionBtn secondary" onClick={onClose}>
                {t('modal.done')}
              </button>
            </>
          ) : (
            <>
              <button className="actionBtn danger" onClick={onImport}>
                {t('modal.importAction')}
              </button>
              <button className="actionBtn secondary" onClick={onClose}>
                {t('modal.cancel')}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

