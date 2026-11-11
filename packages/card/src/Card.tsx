import { CardStyle } from './style'

interface CardProps {
  header?: React.ReactNode
  children: React.ReactNode
}

export function PrxCard({ header, children }: CardProps): React.ReactElement {
  return (
    <div style={CardStyle.container}>
      {header && <div style={CardStyle.header}>{header}</div>}

      <div style={CardStyle.body}>{children}</div>
    </div>
  )
}
