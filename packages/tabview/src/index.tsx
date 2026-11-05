import { useState } from 'react'; import type { ReactNode } from 'react'; import './tabview.css';
export interface TabItem { id: string; label: string; content: ReactNode; disabled?: boolean; }
export interface TabViewProps { tabs: TabItem[]; defaultActiveId?: string; onChange?: (id: string) => void; }
export function TabView({ tabs, defaultActiveId, onChange }: TabViewProps) {
  const [activeId, setActiveId] = useState(defaultActiveId ?? tabs.find((tab) => !tab.disabled)?.id ?? '');
  const active = tabs.find((tab) => tab.id === activeId) ?? tabs.find((tab) => !tab.disabled);
  const activate = (id: string) => { setActiveId(id); onChange?.(id); };
  return <div className="prx-tabview"><div className="prx-tabview__list" role="tablist">{tabs.map((tab) => <button key={tab.id} id={`${tab.id}-tab`} type="button" role="tab" aria-selected={active?.id === tab.id} aria-controls={`${tab.id}-panel`} disabled={tab.disabled} onClick={() => activate(tab.id)}>{tab.label}</button>)}</div>{active && <div id={`${active.id}-panel`} role="tabpanel" aria-labelledby={`${active.id}-tab`}>{active.content}</div>}</div>;
}
