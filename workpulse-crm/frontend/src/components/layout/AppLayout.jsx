
import React, { useEffect, useState } from 'react';
import { Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Sidebar from './Sidebar';
import TopNavbar from './TopNavbar';
import AnimatedSquareBackground from '../common/AnimatedSquareBackground';

export default function AppLayout() {
  const { user, logout } = useAuth();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  // Load saved theme
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('workpulse_theme') || 'light';
  });

  // Apply theme globally
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');

    localStorage.setItem('workpulse_theme', theme);
  }, [theme]);

  const toggleTheme = () => {
    setTheme((current) => (
      current === 'light' ? 'dark' : 'light'
    ));
  };

  return (
    <div className="relative isolate flex h-screen overflow-hidden bg-[#142B45]">
      <AnimatedSquareBackground />

      <div className="relative z-10 flex h-full w-full">

        <Sidebar
          user={user}
          collapsed={collapsed}
          setCollapsed={setCollapsed}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
          theme={theme}
          onToggleTheme={toggleTheme}
        />

        <div className="flex min-w-0 flex-1 flex-col overflow-hidden">

          <TopNavbar
            user={user}
            logout={logout}
            onOpenMobileMenu={() => setMobileOpen(true)}
          />

          <main className="flex-1 overflow-y-auto bg-transparent p-4 sm:p-6">
            <div className="mx-auto max-w-7xl">
              <Outlet />
            </div>
          </main>

        </div>
      </div>
    </div>
  );
}
