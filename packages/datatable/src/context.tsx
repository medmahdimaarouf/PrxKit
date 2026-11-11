import { createContext, useContext } from 'react'

export interface PrxDataTableContextValue<T = unknown> {
  data: readonly T[]
  loading?: boolean
}

const PrxDataTableContext = createContext<PrxDataTableContextValue<any> | null>(null)

interface ProviderProps<T> {
  data: readonly T[]
  loading?: boolean
  children: React.ReactNode
}

export function PrxDataTableProvider<T>({ data, loading, children }: ProviderProps<T>) {
  return (
    <PrxDataTableContext.Provider value={{ data, loading }}>
      {children}
    </PrxDataTableContext.Provider>
  )
}

export function usePrxDataTable<T>() {
  const context = useContext(PrxDataTableContext)

  if (!context) {
    throw new Error('PrxDataTable components must be used inside Root')
  }

  return context as PrxDataTableContextValue<T>
}
