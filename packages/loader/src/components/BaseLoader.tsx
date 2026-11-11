import type { LoaderProps } from '../types/loader.types'
import { LoaderStyle } from '../style/loader.style'

export function PrxBaseLoader({ isLoading, children, message = 'Loading...' }: LoaderProps) {
  // Define styles as an object

  if (isLoading) {
    return (
      <div style={LoaderStyle.container as React.CSSProperties}>
        <div style={LoaderStyle.message}>
          <h3>{message}</h3>
        </div>
      </div>
    )
  }

  return <>{children}</>
}
