import type { Meta, StoryObj } from '@storybook/react'
import {
  IconActivity,
  IconBell,
  IconChartBarPopular,
  IconClock,
  IconDatabase,
  IconDots,
  IconFileText,
  IconFolder,
  IconGitBranch,
  IconHelpCircle,
  IconHome,
  IconLayoutSidebar,
  IconPackage,
  IconPlayerPlay,
  IconPlug,
  IconSearch,
  IconSettings,
  IconStack,
  IconTable,
  IconUserCircle,
} from '@tabler/icons-react'
import React from 'react'
import { SideNav } from '../src'

const meta = {
  title: 'Components/Navigation/SideNav',
  component: SideNav.Layout,
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
  },
  decorators: [
    (Story:any) => (
      <div
        style={{
          width: '100%',
          height: '100vh',
          overflow: 'hidden',
        }}
      >
        <Story />
      </div>
    ),
  ],
  args: {
    onActiveChange: (id: string) => {
      console.log('Active item changed:', id)
    },
    onCollapsedChange: (collapsed: boolean) => {
      console.log('Sidebar collapsed:', collapsed)
    },
    children: (
      <>
        <SideNav.Aside>
          <SideNav.Header>
            <div className="prx-sidebar-brand">
              <div className="prx-brand-mark">C</div>
              <span className="prx-brand-name">CropsFlow</span>
            </div>

            <button
              type="button"
              className="prx-sidebar-toggle"
              title="Collapse sidebar"
              aria-label="Collapse sidebar"
            >
              <IconLayoutSidebar size={19} stroke={1.8} />
            </button>
          </SideNav.Header>

          <SideNav.Content>
            {/* Workspace */}
            <div className="prx-workspace-switcher">
              <div className="prx-workspace-avatar">AC</div>

              <div className="prx-workspace-info">
                <span className="prx-workspace-name">Acme Corporation</span>
                <span className="prx-workspace-plan">Enterprise Workspace</span>
              </div>

              <IconDots className="prx-workspace-more" size={18} />
            </div>

            {/* Search */}
            <div className="prx-sidebar-search">
              <IconSearch size={18} stroke={1.8} />
              <span className="prx-nav-label">Search</span>
              <kbd>⌘ K</kbd>
            </div>

            {/* Main navigation */}
            <SideNav.Menu>
              <SideNav.MenuItem id="home" label="Home" icon={<IconHome size={20} stroke={1.8} />} />

              <SideNav.MenuItem
                id="processes"
                label="Processes"
                icon={<IconActivity size={20} stroke={1.8} />}
              />

              <SideNav.MenuItem
                id="packages"
                label="Packages"
                icon={<IconPackage size={20} stroke={1.8} />}
              />

              <SideNav.MenuItem
                id="runs"
                label="Runs"
                icon={<IconPlayerPlay size={20} stroke={1.8} />}
                badge="12"
              />

              <SideNav.MenuItem
                id="schedules"
                label="Schedules"
                icon={<IconClock size={20} stroke={1.8} />}
              />
              <SideNav.Divider />
              {/* Automation group */}
              <SideNav.MenuGroup id="automation" label="Automation">
                <SideNav.MenuItem
                  id="queues"
                  label="Queues"
                  icon={<IconStack size={20} stroke={1.8} />}
                  badge="3"
                />

                <SideNav.MenuItem
                  id="triggers"
                  label="Triggers"
                  icon={<IconBell size={20} stroke={1.8} />}
                />

                <SideNav.MenuItem
                  id="analytics"
                  label="Analytics"
                  icon={<IconChartBarPopular size={20} stroke={1.8} />}
                />
              </SideNav.MenuGroup>

              {/* Platform group */}
              <SideNav.MenuGroup id="platform" label="Platform">
                <SideNav.MenuItem
                  id="integrations"
                  label="Integrations"
                  icon={<IconPlug size={20} stroke={1.8} />}
                />

                <SideNav.MenuItem
                  id="data-fabric"
                  label="Data Fabric"
                  icon={<IconDatabase size={20} stroke={1.8} />}
                  items={[
                    {
                      id: 'entities',
                      label: 'Entities',
                      icon: <IconTable size={20} stroke={1.8} />,
                    },
                    {
                      id: 'data-sources',
                      label: 'Data Sources',
                      icon: <IconDatabase size={20} stroke={1.8} />,
                    },
                    {
                      id: 'data-mappings',
                      label: 'Data Mappings',
                      icon: <IconGitBranch size={20} stroke={1.8} />,
                      items: [
                        {
                          id: 'mapping-definitions',
                          label: 'Definitions',
                          icon: <IconFileText size={20} stroke={1.8} />,
                        },
                        {
                          id: 'mapping-executions',
                          label: 'Executions',
                          icon: <IconActivity size={20} stroke={1.8} />,
                        },
                      ],
                    },
                  ]}
                />
              </SideNav.MenuGroup>
            </SideNav.Menu>
          </SideNav.Content>

          <SideNav.Footer>
            <button type="button" className="prx-nav-button">
              <IconHelpCircle className="prx-nav-icon" size={20} stroke={1.8} />
              <span className="prx-nav-label">Help center</span>
            </button>

            <button type="button" className="prx-nav-button">
              <IconSettings className="prx-nav-icon" size={20} stroke={1.8} />
              <span className="prx-nav-label">Settings</span>
            </button>

            <div className="prx-user-profile">
              <div className="prx-user-avatar">
                <IconUserCircle size={28} stroke={1.5} />
              </div>

              <div className="prx-user-info">
                <span className="prx-user-name">John Doe</span>
                <span className="prx-user-email">john@example.com</span>
              </div>

              <IconDots className="prx-user-more" size={18} />
            </div>
          </SideNav.Footer>
        </SideNav.Aside>

        <SideNav.Main>
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              minWidth: 0,
              minHeight: 0,
              padding: 24,
              background: '#f9fafb',
            }}
          >
            <h2 style={{ margin: 0, fontSize: 22 }}>Dashboard</h2>

            <p style={{ color: '#6b778c' }}>Welcome to your CropsFlow workspace.</p>
          </div>
        </SideNav.Main>
      </>
    ),
  },
} satisfies Meta<typeof SideNav.Layout>

export default meta

type Story = StoryObj<typeof meta>

export const Default: Story = {}
