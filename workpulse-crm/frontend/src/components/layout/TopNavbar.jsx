
import React, { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, ChevronDown, LogOut, Menu, Settings, User } from 'lucide-react';
import api from '../../services/api';

const ROUTE_TITLES = {
  '/dashboard': 'Dashboard',
  '/sod': 'Start of Day (SOD)',
  '/eod': 'End of Day (EOD)',
  '/reports': 'My Reports',
  '/profile': 'Candidate Profile',
  '/chat': 'Group Chat',
  '/settings': 'Settings',
  '/admin/dashboard': 'Admin Dashboard',
  '/admin/employees': 'Employee Management',
  '/admin/requests': 'Registration Requests',
};

export default function TopNavbar({ user, logout, onOpenMobileMenu }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  const pageTitle = ROUTE_TITLES[location.pathname] || 'WorkPulse CRM';

  const loadNotifications = async () => {
    try {
      const [listRes, countRes] = await Promise.all([
        api.get('/notifications?size=10'),
        api.get('/notifications/unread-count'),
      ]);

      setNotifications(listRes.data.content || []);
      setUnreadCount(countRes.data.unreadCount || 0);
    } catch {
      // Ignore transient errors
    }
  };

  useEffect(() => {
    loadNotifications();

    const timer = setInterval(loadNotifications, 30000);

    return () => clearInterval(timer);
  }, []);

  // Close dropdowns when clicking outside or pressing Escape
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        notificationRef.current &&
        !notificationRef.current.contains(event.target)
      ) {
        setNotifOpen(false);
      }

      if (
        profileRef.current &&
        !profileRef.current.contains(event.target)
      ) {
        setProfileOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setNotifOpen(false);
        setProfileOpen(false);
      }
    };

    document.addEventListener('pointerdown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('pointerdown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const markRead = async (id) => {
    try {
      await api.post(`/notifications/${id}/read`);
      await loadNotifications();
    } catch {
      // Ignore transient errors
    }
  };

  const markAllRead = async () => {
    try {
      await api.post('/notifications/read-all');
      await loadNotifications();
    } catch {
      // Ignore transient errors
    }
  };

  return (
    <header className="glass-nav sticky top-0 z-30 flex h-16 items-center justify-between px-3 sm:px-6">

      {/* Left section */}
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <button
          onClick={onOpenMobileMenu}
          className="shrink-0 rounded-xl p-2 text-[#123F46] hover:bg-[#E8FAF9] lg:hidden"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-xs text-[#718589]">
            <span className="inline-flex font-bold tracking-wide">
              <span className="text-[#0879B9]">W</span>
              <span className="text-[#0879B9]">O</span>
              <span className="text-[#0879B9]">R</span>
              <span className="text-[#0879B9]">K</span>
              <span className="text-[#0879B9]">P</span>
              <span className="text-[#0879B9]">L</span>
              <span className="text-[#0879B9]">U</span>
              <span className="text-[#0879B9]">S</span>
            </span>


          </div>

          <h1 className="truncate text-base font-semibold text-[#183438] sm:text-lg">
            {pageTitle}
          </h1>
        </div>
      </div>

      {/* Right section */}
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">

        {/* Notifications */}
        <div className="relative" ref={notificationRef}>
          <button
            onClick={() => {
              setNotifOpen((prev) => !prev);
              setProfileOpen(false);
            }}
            className="relative rounded-xl border border-[#20CFCB]/25 bg-white/80 p-2 text-[#123F46] transition-colors hover:bg-[#E8FAF9]"
            aria-label="Notifications"
            aria-expanded={notifOpen}
            aria-haspopup="true"
          >
            <Bell className="h-5 w-5 text-[#20CFCB]" />

            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#20CFCB] px-1 text-[10px] font-bold text-[#123F46]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {notifOpen && (
            <div
              className="
                glass-card fixed left-3 right-3 top-20 z-50
                max-h-[min(70vh,32rem)] overflow-hidden
                rounded-2xl bg-white/95 p-3 shadow-aqua
                sm:absolute sm:left-auto sm:right-0 sm:top-full
                sm:mt-2 sm:w-96
              "
            >
              {/* Notification header */}
              <div className="mb-2 flex items-center justify-between gap-2 border-b border-[#20CFCB]/20 pb-2">
                <span className="text-sm font-semibold text-[#183438]">
                  Notifications
                </span>

                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="shrink-0 text-xs font-medium text-[#20CFCB] hover:text-[#123F46]"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              {/* Notification list */}
              <div className="max-h-[calc(70vh-5rem)] space-y-2 overflow-y-auto overscroll-contain">
                {notifications.length === 0 ? (
                  <p className="py-6 text-center text-xs text-[#52696D]">
                    No notifications yet
                  </p>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => !n.read && markRead(n.id)}
                      className={`cursor-pointer break-words rounded-xl border p-3 text-xs transition-colors ${n.read
                        ? 'border-transparent bg-slate-50/70 text-[#52696D]'
                        : 'border-[#20CFCB]/30 bg-[#E8FAF9]/60 text-[#183438]'
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="min-w-0 font-semibold">
                          {n.title}
                        </span>

                        {!n.read && (
                          <span className="h-2 w-2 shrink-0 rounded-full bg-[#20CFCB]" />
                        )}
                      </div>

                      <p className="mt-1 leading-relaxed">
                        {n.message}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Profile Dropdown */}
        <div className="relative" ref={profileRef}>
          <button
            onClick={() => {
              setProfileOpen((prev) => !prev);
              setNotifOpen(false);
            }}
            className="flex items-center gap-2 rounded-xl border border-[#20CFCB]/25 bg-white/80 px-2 py-1.5 text-left transition-colors hover:bg-[#E8FAF9] sm:px-3"
            aria-expanded={profileOpen}
            aria-haspopup="true"
            aria-label="Profile menu"
          >
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#123F46] text-xs font-bold text-[#63E6E2]">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'U'}
            </div>

            <div className="hidden sm:block">
              <p className="text-xs font-semibold leading-tight text-[#183438]">
                {user?.fullName}
              </p>
              <p className="text-[11px] text-[#718589]">
                {user?.role}
              </p>
            </div>

            <ChevronDown className="h-4 w-4 text-[#52696D]" />
          </button>

          {profileOpen && (
            <div className="glass-card absolute right-0 z-50 mt-2 w-52 rounded-2xl bg-white/95 p-2 shadow-aqua">
              <div className="border-b border-[#20CFCB]/20 px-3 py-2">
                <p className="truncate text-xs font-semibold text-[#183438]">
                  {user?.fullName}
                </p>
                <p className="truncate text-[11px] text-[#52696D]">
                  {user?.email}
                </p>
              </div>

              {user?.role === 'USER' && (
                <button
                  onClick={() => {
                    setProfileOpen(false);
                    navigate('/profile');
                  }}
                  className="mt-1 flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#183438] hover:bg-[#E8FAF9]"
                >
                  <User className="h-4 w-4 text-[#20CFCB]" />
                  Candidate Profile
                </button>
              )}

              <button
                onClick={() => {
                  setProfileOpen(false);
                  navigate('/settings');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-[#183438] hover:bg-[#E8FAF9]"
              >
                <Settings className="h-4 w-4 text-[#20CFCB]" />
                Settings
              </button>

              <button
                onClick={() => {
                  setProfileOpen(false);
                  logout();
                  navigate('/login');
                }}
                className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
