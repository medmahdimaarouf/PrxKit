import { usePrxDataTable } from '../context'
import type { PrxDataTableBodyProps } from '../types'

export function Body<T = any>({ children }: PrxDataTableBodyProps<T>) {
  const { data } = usePrxDataTable<T>()

  return (
    <tbody
      style={{
        border: '1px solid #e2e8f0',
        padding: '8px',
      }}
    >
      {(data || []).map((item, index) =>
        children({
          item,
          index,
        }),
      )}
    </tbody>
  )
}
