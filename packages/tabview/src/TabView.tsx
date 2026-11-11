import { Children, isValidElement, useState } from 'react'
import { TabViewStyle } from './styles'

export interface PrxTabProps {
  title?: React.ReactNode
  header?: React.ReactNode
  children: React.ReactNode
}

export function PrxTab(_: PrxTabProps): React.ReactElement | null {
  return null
}

export interface PrxTabViewProps extends React.HTMLAttributes<HTMLDivElement> {
  children: React.ReactElement<PrxTabProps> | React.ReactElement<PrxTabProps>[]
  defaultIndex?: number
}

export function PrxTabView(props: PrxTabViewProps): React.ReactElement {
  const tabs = Children.toArray(props.children).filter(
    isValidElement,
  ) as React.ReactElement<PrxTabProps>[]

  const [activeTab, setActiveTab] = useState(props.defaultIndex ?? 0)

  return (
    <div style={TabViewStyle.container} {...props}>
      <div style={TabViewStyle.header}>
        {tabs.map((tab, index) => (
          <div
            key={index}
            onClick={() => setActiveTab(index)}
            style={{
              ...TabViewStyle.tab,
              ...(index === activeTab ? TabViewStyle.activeTab : {}),
            }}
          >
            {tab.props.header ?? tab.props.title}
          </div>
        ))}
      </div>

      <div style={TabViewStyle.body}>{tabs[activeTab]?.props.children}</div>
    </div>
  )
}
