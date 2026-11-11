// ---------------------------------------------------------------------------
// Single alert card
// ---------------------------------------------------------------------------

import { useState } from 'react'
import { SEVERITY_COLORS, SIZE_WIDTH } from '../styles/taoster.styles'
import { ToastIcon } from './ToastIcon'
import type { ResolvedAlert } from '../types/toaster.types'

export function PrxToast({
  alert,
  onDismiss,
}: {
  alert: ResolvedAlert
  onDismiss: (id: string) => void
}) {
  const [leaving, setLeaving] = useState(false)
  const colors = SEVERITY_COLORS[alert.servity || 'info']

  const handleDismiss = () => {
    setLeaving(true)
    // let the exit animation play before removing from the store
    setTimeout(() => onDismiss(alert.id), 160)
  }

  return (
    <div
      role="alert"
      aria-live={alert.servity === 'danger' ? 'assertive' : 'polite'}
      style={{
        pointerEvents: 'auto',
        width: SIZE_WIDTH[alert.size],
        maxWidth: 'calc(100vw - 32px)',
        display: 'flex',
        gap: '10px',
        alignItems: 'flex-start',
        background: '#FFFFFF',
        borderLeft: `3px solid ${colors.accent}`,
        borderRadius: '10px',
        boxShadow: '0 4px 16px rgba(15, 23, 42, 0.12), 0 1px 3px rgba(15, 23, 42, 0.08)',
        padding: '12px 14px',
        fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        animation: leaving
          ? 'prx-alert-out 160ms ease-in forwards'
          : 'prx-alert-in 220ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
    >
      <div style={{ color: colors.accent, flexShrink: 0, marginTop: '1px' }}>
        <ToastIcon name={alert.icon} />
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        {alert.title && (
          <div
            style={{
              fontWeight: 600,
              fontSize: '13.5px',
              color: '#0F172A',
              marginBottom: '2px',
            }}
          >
            {alert.title}
          </div>
        )}
        <div style={{ fontSize: '13px', color: '#475569', lineHeight: 1.45 }}>{alert.content}</div>
      </div>

      {alert.closable && (
        <button
          onClick={handleDismiss}
          aria-label="Dismiss"
          style={{
            flexShrink: 0,
            border: 'none',
            background: 'transparent',
            color: '#94A3B8',
            cursor: 'pointer',
            padding: '2px',
            borderRadius: '4px',
            display: 'flex',
          }}
        >
          <svg
            width="14"
            height="14"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <path d="M5 5l10 10M15 5L5 15" />
          </svg>
        </button>
      )}
    </div>
  )
}
