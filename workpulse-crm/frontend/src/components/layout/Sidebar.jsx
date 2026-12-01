
import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Sun,
  Moon,
  FileBarChart2,
  UserCheck,
  MessageSquare,
  Settings,
  Users,
  ClipboardList,
  ClipboardCheck,
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react';
import BrandLogo from '../common/BrandLogo';

export default function Sidebar({
  user,
  collapsed,
  setCollapsed,
  mobileOpen,
  setMobileOpen,
  theme,
  onToggleTheme,
}) {
  const isAdmin = user?.role === 'ADMIN';

  const userNav = [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/sod', label: 'Start of Day', icon: Sun },
    { to: '/eod', label: 'End of Day', icon: Moon },
    { to: '/reports', label: 'My Reports', icon: FileBarChart2 },
    { to: '/profile', label: 'Candidate Profile', icon: UserCheck },
    { to: '/chat', label: 'Group Chat', icon: MessageSquare },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  const adminNav = [
    {
      to: '/admin/dashboard',
      label: 'Admin Dashboard',
      icon: LayoutDashboard,
    },
    {
      to: '/admin/daily-reports',
      label: 'Daily SOD/EOD Tracker',
      icon: ClipboardCheck,
    },
    {
      to: '/admin/employees',
      label: 'Employee Management',
      icon: Users,
    },
    {
      to: '/admin/requests',
      label: 'Registration Requests',
      icon: ClipboardList,
    },
    {
      to: '/chat',
      label: 'Group Chat',
      icon: MessageSquare,
    },
    {
      to: '/settings',
      label: 'Settings & Deadlines',
      icon: Settings,
    },
  ];

  const navItems = isAdmin ? adminNav : userNav;

  const sidebarContent = (
    <div className="flex h-full flex-col bg-[#164e54] text-white shadow-xl">

      {/* Sidebar Header */}
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
        <BrandLogo variant="sidebar" collapsed={collapsed} />

        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden rounded-lg p-1.5 text-white/75 transition-colors hover:bg-white/10 hover:text-white lg:inline-flex"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="h-4 w-4" />
          ) : (
            <ChevronLeft className="h-4 w-4" />
          )}
        </button>

        <button
          onClick={() => setMobileOpen(false)}
          className="rounded-lg p-1.5 text-white/75 hover:bg-white/10 hover:text-white lg:hidden"
          aria-label="Close sidebar"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation and Theme Toggle */}
      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <div className="space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/admin/dashboard' || item.to === '/dashboard'}
                onClick={() => setMobileOpen(false)}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-150 ${isActive
                    ? 'bg-[#20CFCB] text-[#123F46] shadow-aqua-sm font-semibold'
                    : 'text-white/85 hover:bg-white/10 hover:text-white'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon
                      className={`h-5 w-5 shrink-0 ${isActive ? 'text-[#123F46]' : 'text-white'
                        }`}
                    />

                    {!collapsed && (
                      <span className="truncate">{item.label}</span>
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Theme Toggle */}
        <div className="mt-3 border-t border-white/15 pt-3">
          <button
            type="button"
            onClick={onToggleTheme}
            title={
              collapsed
                ? theme === 'light'
                  ? 'Switch to Dark Mode'
                  : 'Switch to Light Mode'
                : undefined
            }
            aria-label={
              theme === 'light'
                ? 'Switch to Dark Mode'
                : 'Switch to Light Mode'
            }
            className={`group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-white/90 transition-all duration-200 hover:bg-white/10 hover:text-white ${collapsed ? 'justify-center' : 'justify-between'
              }`}
          >
            <span className="flex min-w-0 items-center gap-3">
              {theme === 'light' ? (
                <Moon className="h-5 w-5 shrink-0 text-[#63E6E2]" />
              ) : (
                <Sun className="h-5 w-5 shrink-0 text-[#F6D365]" />
              )}

              {!collapsed && (
                <span className="truncate">
                  {theme === 'light' ? 'Dark Mode' : 'Light Mode'}
                </span>
              )}
            </span>

            {!collapsed && (
              <span
                className={`relative inline-flex h-5 w-9 shrink-0 items-center overflow-hidden rounded-full transition-colors duration-300 ${theme === 'dark' ? 'bg-[#20CFCB]' : 'bg-white/25'
                  }`}
              >
                <span
                  className={`absolute left-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform duration-300 ${theme === 'dark' ? 'translate-x-4' : 'translate-x-0'
                    }`}
                />
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Sidebar Footer */}
      <div className="border-t border-white/10 p-3">
        {!collapsed ? (
          <div className="rounded-xl bg-white/10 px-3 py-2.5 text-xs text-white/80">
            <p className="font-semibold text-[#63E6E2]">ICONIC HUB</p>
            <p className="truncate text-white/70">
              WorkPulse CRM Enterprise
            </p>
          </div>
        ) : (
          <div className="flex justify-center text-xs font-bold text-[#63E6E2]">
            IH
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`hidden shrink-0 transition-all duration-200 lg:block ${collapsed ? 'w-20' : 'w-64'
          }`}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#123F46]/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />

          <aside className="relative z-10 w-64 max-w-[80vw]">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
