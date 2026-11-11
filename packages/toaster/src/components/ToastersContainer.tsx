import { forwardRef, useEffect, useRef, useState } from 'react'
import type {
  AlertHorizontalPosition,
  AlertVerticalPosition,
  ResolvedAlert,
} from '../types/toaster.types'
import { zonePosition } from '../helpers'
import { PrxToast } from './Toast'
import { ToasterStore } from '../toaster.store'
import { KEYFRAMES } from '../styles/taoster.styles'

export const PrxToastersContainer = forwardRef<HTMLDivElement, {}>((_props, ref) => {
  const [alerts, setAlerts] = useState<ResolvedAlert[]>([])
  const injectedStyles = useRef(false)

  useEffect(() => {
    if (!injectedStyles.current && typeof document !== 'undefined') {
      const styleTag = document.createElement('style')
      styleTag.setAttribute('data-prx-alerts', 'true')
      styleTag.textContent = KEYFRAMES
      document.head.appendChild(styleTag)
      injectedStyles.current = true
    }
    return ToasterStore.subscribe(setAlerts)
  }, [])

  const zones = new Map<string, ResolvedAlert[]>()
  for (const alert of alerts) {
    const key = `${alert.verticalPosition}-${alert.horizontalPosition}`
    if (!zones.has(key)) zones.set(key, [])
    zones.get(key)!.push(alert)
  }

  return (
    <div ref={ref} style={{ position: 'fixed', inset: 0, pointerEvents: 'none' }}>
      {Array.from(zones.entries()).map(([key, zoneAlerts]) => {
        const [vertical, horizontal] = key.split('-') as [
          AlertVerticalPosition,
          AlertHorizontalPosition,
        ]
        return (
          <div key={key} style={zonePosition(vertical, horizontal)}>
            {zoneAlerts.map((alert) => (
              <PrxToast
                key={alert.id}
                alert={alert}
                onDismiss={ToasterStore.dismiss.bind(ToasterStore)}
              />
            ))}
          </div>
        )
      })}
    </div>
  )
})

PrxToastersContainer.displayName = 'PrxToastersContainer'
