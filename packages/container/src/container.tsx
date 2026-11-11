import type { CSSProperties } from 'react'

const styles: CSSProperties = {
  margin: '0 auto',
  padding: 12,
}
export interface PrxContainerProps extends React.HTMLAttributes<HTMLDivElement> {
  children: any
}

export function PrxContainer(props: PrxContainerProps) {
  return (
    <div style={styles} {...props}>
      {props.children}
    </div>
  )
}
