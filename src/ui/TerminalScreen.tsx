import type { PropsWithChildren } from 'react'
import './terminalScreen.css'

export function TerminalScreen(props: PropsWithChildren<{
  promptHint: string
  footerHint: string
}>) {
  const { promptHint, footerHint, children } = props

  return (
    <div className="terminalWrap" role="main">
      <div className="terminal">
        <div className="terminalHeader">
          <div className="terminalHint">{promptHint}</div>
        </div>

        <div className="terminalBody" aria-live="polite">
          <div className="terminalText">{children}</div>
        </div>

        <div className="terminalFooter">
          <div className="terminalFooterText">{footerHint}</div>
        </div>
      </div>
    </div>
  )
}

