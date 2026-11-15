
import { createContext, useContext } from 'react'

export interface SideNavContextValue {
  collapsed: boolean
  setCollapsed: (value: boolean) => void
  toggleCollapsed: () => void
  activeItem: string | null
  setActiveItem: (id: string | null) => void
}

export const SideNavContext = createContext<SideNavContextValue | null>(null)

export function useSideNav() {
  const context = useContext(SideNavContext)

  if (!context) {
    throw new Error('SideNav components must be used within SideNav.Layout')
  }

  return context
}
