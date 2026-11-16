import React, { useState } from 'react'
import './sidenav.style.scss'
import { IconChevronDown, IconChevronRight } from '@tabler/icons-react'
import { SideNavContext, useSideNav } from './SideNav.context'

export interface MenuItem {
  id: string
  label?: string
  icon?: React.ReactNode
  badge?: React.ReactNode | string
  items?: MenuItem[]
}

export interface SideNavHeaderProps extends React.HTMLAttributes<HTMLDivElement> {
}
export const SideNavHeader = (props: SideNavHeaderProps) => {
  return <div className="prx-sidebar-header">{props.children}</div>
}

export interface SideNavrProps extends React.HTMLAttributes<HTMLDivElement> {
  collapsed?: boolean
  activeItem?: string | null
  onActiveChange: (id: string | null) => void
  onCollapsedChange: (collapsed: boolean) => void
}
export const SideNavLayout = (props: SideNavrProps) => {
  const [collapsed, setCollapsedState] = useState(props.collapsed ?? false)
  const [activeItem, setActiveItemState] = useState<string | null>(
    props.activeItem ?? null
  )

  const setCollapsed = (value: boolean) => {
    setCollapsedState(value)
    props.onCollapsedChange?.(value)
  }

  const toggleCollapsed = () => {
    setCollapsed(!collapsed)
  }

  const setActiveItem = (id: string | null) => {
    if (id === activeItem) return

    setActiveItemState(id)
    props.onActiveChange?.(id)
  }
  return (
    <SideNavContext.Provider
      value={{
        collapsed,
        setCollapsed,
        toggleCollapsed,
        activeItem,
        setActiveItem,
      }}
    >
      <div className={`prx-app-shell ${collapsed ? 'is-collapsed' : ''}`}>{props.children}</div>
    </SideNavContext.Provider>
  )
}

export interface SideNavFooterProps extends React.HTMLAttributes<HTMLDivElement> {
  children?: React.ReactNode
}
export const SideNavFooter = (props: SideNavFooterProps) => {
  return <div className="prx-sidebar-footer">{props.children}</div>
}

export const SideNavContent = (props: React.HTMLAttributes<HTMLDivElement>) => {
  return <div className="prx-sidebar-content">{props.children}</div>
}

export const SideNavAside = (props: React.HTMLAttributes<HTMLDivElement>) => {
  return <aside className="prx-sidebar">{props.children}</aside>
}

export const SideNavMain = (props: React.HTMLAttributes<HTMLDivElement>) => {
  return <main className="prx-main">{props.children}</main>
}

export const SideNavMenu = (props: React.HTMLAttributes<HTMLUListElement>) => {
  return (
    <nav className="prx-sidebar-nav">
      <ul className="prx-nav-list">{props.children}</ul>
    </nav>
  )
}

export interface SideNavMenuGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  id: string
  label?: string
  items?: MenuItem[]
}
export const SideNavMenuGroup = (props: SideNavMenuGroupProps) => {
  function renderLabel() {
    return !!props.label ? <h3 className="prx-nav-group-label">{props.label}</h3> : <></>
  }
  function renderItems() {
    return (
      <ul className="prx-nav-list">
        {props.items?.map((item) => (
          <SideNavMenuItem
            id={item.id}
            label={item.label}
            icon={item.icon}
            badge={item.badge}
          ></SideNavMenuItem>
        ))}
      </ul>
    )
  }
  return (
    <section className="prx-nav-group" ariea-id={props.id} {...props}>
      {renderLabel()}
      <ul className="prx-nav-list">
        {(!!props.items && props.items.length > 0) ?? renderItems()}
        {props.children}
      </ul>
    </section>
  )
}
export interface SideNavMenuItemProps {
  id: string
  label?: string
  icon?: React.ReactNode
  badge?: React.ReactNode | string
  items?: MenuItem[]
}
export const SideNavMenuItem = (props: SideNavMenuItemProps) => {
  const { collapsed, activeItem, setActiveItem } = useSideNav()
  const [expandedGroups, setExpandedGroups] = useState<Set<string>>(() => new Set())

  const renderItem = (item: MenuItem, nested = false) => {
    const hasChildren = Boolean(item.items?.length)
    const isExpanded = expandedGroups.has(item.id)
    const isActive = activeItem === item.id
    const toggleGroup = (id: string) => {
      setExpandedGroups((current) => {
        const next = new Set(current)
        if (next.has(id)) next.delete(id)
        else next.add(id)
        return next
      })
    }

    function renderBadge() {
      return typeof item.badge == 'string' ? (
        <span className="prx-nav-badge">{item.badge}</span>
      ) : (
        item.badge
      )
    }
    return (
      <li
        key={item.id}
        className={`prx-nav-item ${nested ? 'is-nested' : ''} ${isActive ? 'is-active' : ''}`}
      >
        <button
          type="button"
          className="prx-nav-button"
          title={collapsed ? item.label : undefined}
          aria-current={isActive ? 'page' : undefined}
          aria-expanded={hasChildren && !collapsed ? isExpanded : undefined}
          onClick={() => {
            if (hasChildren) {
              if (!collapsed) toggleGroup(item.id)
              else setActiveItem(item.id)
            } else {
              setActiveItem(item.id)
            }
          }}
        >
          {item.icon}
          {item.label && <span className="prx-nav-label">{item.label}</span>}

          {!collapsed && item.badge && renderBadge()}

          {!collapsed && hasChildren && (
            <span className="prx-nav-chevron">
              {isExpanded ? <IconChevronDown size={16} /> : <IconChevronRight size={16} />}
            </span>
          )}
        </button>

        {/* Do not mount submenu elements while collapsed. */}
        {!collapsed && hasChildren && isExpanded && (
          <ul className="prx-nav-submenu">{item.items!.map((child) => renderItem(child, true))}</ul>
        )}
      </li>
    )
  }
  return renderItem(
    {
      label: props.label,
      id: props.id,
      icon: props.icon,
      badge: props.badge,
      items: props.items,
    },
    false,
  )
}

export const SideNavDivider = (props: React.HTMLAttributes<HTMLHRElement>) => {
  return <hr className="prx-nav-divider" {...props} />
}
