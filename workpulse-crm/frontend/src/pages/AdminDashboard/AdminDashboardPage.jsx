
import React, { useEffect, useMemo, useState } from 'react';
import {
  Users,
  UserCheck,
  Clock,
  Sun,
  Moon,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Flame,
  Search,
  Mail,
  ShieldCheck,
  Code2,
  RefreshCw,
} from 'lucide-react';

import InteractiveBackground from '../../components/common/InteractiveBackground';
import GlassCard from '../../components/common/GlassCard';
import api from '../../services/api';

export default function AdminDashboardPage() {
  const [data, setData] = useState(null);
  const [dateFilter, setDateFilter] = useState('');
  const [loading, setLoading] = useState(true);

  const [users, setUsers] = useState([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [userSearch, setUserSearch] = useState('');

  const loadDashboard = async (dateVal = '') => {
    setLoading(true);

    try {
      const q = dateVal ? `?date=${dateVal}` : '';
      const res = await api.get(`/admin/dashboard${q}`);
      setData(res.data);
    } catch (err) {
      console.error('Dashboard loading failed:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadUsers = async () => {
    setUsersLoading(true);

    try {
      const { data } = await api.get('/admin/users?size=100');

      setUsers(
        Array.isArray(data)
          ? data
          : data.content || []
      );
    } catch (err) {
      console.error('Users loading failed:', err);
      setUsers([]);
    } finally {
      setUsersLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();

    if (!query) return users;

    return users.filter((u) =>
      `${u.fullName || ''} ${u.email || ''} ${u.domain || ''} ${u.role || ''}`
        .toLowerCase()
        .includes(query)
    );
  }, [users, userSearch]);

  const streakMap = useMemo(() => {
    return new Map(
      (data?.topStreaks || []).map((s) => [
        String(s.userId),
        s,
      ])
    );
  }, [data?.topStreaks]);

  if (loading && !data) {
    return (
      <div className="py-12 text-center text-sm text-[#718589]">
        Loading Admin Dashboard...
      </div>
    );
  }

  if (!data) {
    return (
      <div className="py-12 text-center text-sm text-[#718589]">
        Unable to load dashboard information.
        <button
          onClick={() => loadDashboard(dateFilter)}
          className="ml-2 font-semibold text-[#20CFCB]"
        >
          Try again
        </button>
      </div>
    );
  }

  const kpis = [
    {
      label: 'Total Users',
      value: data.totalUsers,
      icon: Users,
      accent: 'bg-[#E8FAF9] text-[#123F46]',
    },
    {
      label: 'Active Users',
      value: data.activeUsers,
      icon: UserCheck,
      accent: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: 'Pending Requests',
      value: data.pendingRegistrationRequests,
      icon: Clock,
      accent: 'bg-amber-100 text-amber-700',
    },
    {
      label: "Today's SOD",
      value: data.todaySodSubmissions,
      icon: Sun,
      accent: 'bg-[#E8FAF9] text-[#20CFCB]',
    },
    {
      label: "Today's EOD",
      value: data.todayEodSubmissions,
      icon: Moon,
      accent: 'bg-sky-100 text-sky-700',
    },
    {
      label: 'On-Time EOD',
      value: data.onTimeEodSubmissions,
      icon: CheckCircle2,
      accent: 'bg-emerald-100 text-emerald-700',
    },
    {
      label: 'Late EOD',
      value: data.lateEodSubmissions,
      icon: AlertTriangle,
      accent: 'bg-orange-100 text-orange-700',
    },
    {
      label: 'Missed EOD',
      value: data.missedEodSubmissions,
      icon: XCircle,
      accent: 'bg-rose-100 text-rose-700',
    },
  ];

  const maxDaily = Math.max(
    1,
    ...(data.dailyAnalytics || []).map((d) =>
      Math.max(
        d.sodSubmittedCount || 0,
        (d.eodOnTimeCount || 0) +
        (d.eodLateCount || 0) +
        (d.eodMissedCount || 0)
      )
    )
  );

  return (
    <div className="relative isolate min-h-screen">
      <InteractiveBackground />

      <div className="relative z-10 space-y-5 p-3 sm:space-y-7 sm:p-5 lg:space-y-8 lg:p-8">

        {/* HEADER AND DATE FILTER */}
        <GlassCard className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-[#183438] sm:text-lg">
              ICONIC HUB Operations Overview
            </h2>
            <p className="mt-1 text-xs text-[#718589]">
              Reporting Date: {data.date}
            </p>
          </div>

          <div className="flex w-full items-center gap-2 sm:w-auto">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                loadDashboard(e.target.value);
              }}
              className="input-aqua min-w-0 flex-1 sm:w-auto chat-message-input"
            />

            {dateFilter && (
              <button
                onClick={() => {
                  setDateFilter('');
                  loadDashboard('');
                }}
                className="btn-ghost-aqua shrink-0 text-xs"
              >
                Reset
              </button>
            )}
          </div>
        </GlassCard>

        {/* KPI CARDS */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-2 sm:gap-4 xl:grid-cols-4">
          {kpis.map((k) => {
            const Icon = k.icon;

            return (
              <GlassCard
                key={k.label}
                hover
                className="min-w-0 p-3 sm:p-5 lg:p-6"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-semibold uppercase leading-tight text-[#718589] sm:text-xs">
                    {k.label}
                  </span>

                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg sm:h-10 sm:w-10 sm:rounded-xl ${k.accent}`}
                  >
                    <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                  </div>
                </div>

                <p className="mt-3 text-2xl font-bold text-[#183438] sm:mt-4 sm:text-3xl">
                  {k.value ?? 0}
                </p>
              </GlassCard>
            );
          })}
        </div>

        {/* RESPONSIVE ANALYTICS GRAPH */}
        <GlassCard className="min-w-0 overflow-hidden p-3 sm:p-5 lg:p-6">
          <div className="mb-5 flex flex-col gap-3 sm:mb-7 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h3 className="text-sm font-bold text-[#183438] sm:text-base">
                7-Day SOD &amp; EOD Submission Analytics
              </h3>
              <p className="mt-1 text-[10px] text-[#718589] sm:text-xs">
                Daily submission performance
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-[10px] text-[#718589] sm:gap-x-5 sm:text-xs">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#20CFCB]" />
                SOD
              </span>

              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-[#43f457]" />
                On-Time EOD
              </span>

              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-sm bg-amber-400" />
                Late/Missed
              </span>
            </div>
          </div>

          {/* CHART */}
          <div className="w-full min-w-0">
            <div className="grid grid-cols-7 gap-1 sm:gap-3 lg:gap-5">
              {(data.dailyAnalytics || []).map((day) => {
                const chartMaxHeight = 240;

                const sodH = Math.round(
                  ((day.sodSubmittedCount || 0) / maxDaily) * chartMaxHeight
                );

                const eodOnH = Math.round(
                  ((day.eodOnTimeCount || 0) / maxDaily) * chartMaxHeight
                );

                const eodBadH = Math.round(
                  (((day.eodLateCount || 0) + (day.eodMissedCount || 0)) /
                    maxDaily) *
                  chartMaxHeight
                );

                return (
                  <div
                    key={day.date}
                    className="flex min-w-0 flex-col items-center"
                  >
                    {/* BAR AREA */}
                    <div className="flex h-36 w-full items-end justify-center gap-[3px] sm:h-48 sm:gap-2 lg:h-[280px] lg:gap-3">
                      <div
                        className="w-1.5 max-w-[18%] rounded-t-sm bg-[#20CFCB] transition-all duration-300 sm:w-3 sm:rounded-t-md lg:w-5"
                        style={{
                          height: `${Math.max(3, (sodH / chartMaxHeight) * 100)}%`,
                        }}
                        title={`SOD: ${day.sodSubmittedCount || 0}`}
                      />

                      <div
                        className="w-1.5 max-w-[18%] rounded-t-sm bg-[#43f457] transition-all duration-300 sm:w-3 sm:rounded-t-md lg:w-5"
                        style={{
                          height: `${Math.max(3, (eodOnH / chartMaxHeight) * 100)}%`,
                        }}
                        title={`On-Time EOD: ${day.eodOnTimeCount || 0}`}
                      />

                      <div
                        className="w-1.5 max-w-[18%] rounded-t-sm bg-amber-400 transition-all duration-300 sm:w-3 sm:rounded-t-md lg:w-5"
                        style={{
                          height: `${Math.max(3, (eodBadH / chartMaxHeight) * 100)}%`,
                        }}
                        title={`Late/Missed: ${(day.eodLateCount || 0) + (day.eodMissedCount || 0)}`}
                      />
                    </div>

                    {/* DATE LABEL */}
                    <span className="mt-3 whitespace-nowrap text-[9px] font-semibold text-[#718589] sm:mt-4 sm:text-xs">
                      {day.date.slice(5)}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          <p className="mt-5 border-t border-[#20CFCB]/10 pt-3 text-[10px] text-[#718589] sm:text-xs">
            Daily submission counts for the selected reporting period.
          </p>
        </GlassCard>

        {/* TOP STREAKS - BELOW THE GRAPH */}
        <GlassCard className="min-w-0 p-4 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <Flame className="h-5 w-5 text-amber-500" />
            <h3 className="text-sm font-semibold text-[#183438] sm:text-base">
              Top Streaks
            </h3>
          </div>

          {!data.topStreaks?.length ? (
            <p className="rounded-xl bg-[#F5FBFB] p-4 text-xs text-[#718589]">
              No streak data yet.
            </p>
          ) : (
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {data.topStreaks.map((s, index) => (
                <div
                  key={s.userId}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-[#F5FBFB] px-3 py-3 sm:px-4"
                >
                  <div className="flex min-w-0 items-center gap-2.5">
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#123F46] text-xs font-bold text-[#63E6E2]">
                      {index + 1}
                    </div>

                    <div className="min-w-0">
                      <p className="truncate text-xs font-semibold text-[#183438]">
                        {s.fullName}
                      </p>
                      <p className="truncate text-[10px] text-[#718589]">
                        {s.domain || 'General'}
                      </p>
                    </div>
                  </div>

                  <div className="shrink-0 text-right">
                    <p className="text-sm font-bold text-[#123F46]">
                      {s.currentStreak}d
                    </p>
                    <p className="text-[10px] text-[#718589]">
                      Best: {s.longestStreak}d
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* TEAM MEMBERS OVERVIEW */}
        <GlassCard className="min-w-0 p-4 sm:p-6">
          <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex items-center gap-2">
                <Users className="h-5 w-5 text-[#20CFCB]" />
                <h3 className="text-base font-bold text-[#183438]">
                  Team Members Overview
                </h3>
              </div>

              <p className="mt-1 text-xs text-[#718589]">
                View registered users and their profile information.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="rounded-full bg-[#E8FAF9] px-3 py-1.5 text-xs font-semibold text-[#123F46]">
                {users.length} Members
              </span>

              <button
                onClick={loadUsers}
                disabled={usersLoading}
                title="Refresh users"
                className="rounded-xl border border-[#20CFCB]/25 p-2 text-[#123F46] transition hover:bg-[#E8FAF9] disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-4 w-4 ${usersLoading ? 'animate-spin' : ''}`}
                />
              </button>
            </div>
          </div>

          {/* SEARCH */}
          <div className="relative mb-5">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718589]" />

            <input
              type="text"
              value={userSearch}
              onChange={(e) => setUserSearch(e.target.value)}
              placeholder="Search by name, email, domain or role..."
              className="input-aqua w-full pl-10 chat-message-input"
            />
          </div>

          {/* USERS */}
          {usersLoading ? (
            <div className="py-10 text-center text-xs text-[#718589]">
              Loading team members...
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="rounded-xl bg-[#F5FBFB] px-4 py-10 text-center">
              <Users className="mx-auto mb-2 h-8 w-8 text-[#20CFCB]" />
              <p className="text-sm font-semibold text-[#183438]">
                No members found
              </p>
              <p className="mt-1 text-xs text-[#718589]">
                Try another search.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
              {filteredUsers.map((u) => {
                const streak = streakMap.get(String(u.id));
                const isUserAdmin = u.role === 'ADMIN';

                return (
                  <div
                    key={u.id}
                    className="min-w-0 rounded-2xl border border-[#20CFCB]/20 bg-white/75 p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
                  >
                    <div className="flex items-start gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#123F46] text-base font-bold text-[#63E6E2]">
                        {u.fullName?.charAt(0)?.toUpperCase() || 'U'}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="break-words text-sm font-bold text-[#183438]">
                          {u.fullName || 'Unnamed User'}
                        </p>

                        <span
                          className={`mt-1 inline-flex items-center gap-1 rounded-full px-2 py-1 text-[10px] font-semibold ${isUserAdmin
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-[#E8FAF9] text-[#123F46]'
                            }`}
                        >
                          {isUserAdmin ? (
                            <ShieldCheck className="h-3 w-3" />
                          ) : (
                            <UserCheck className="h-3 w-3" />
                          )}
                          {u.role || 'USER'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-[#20CFCB]/15 pt-3">
                      <div className="flex min-w-0 items-center gap-2 text-xs text-[#718589]">
                        <Mail className="h-3.5 w-3.5 shrink-0 text-[#20CFCB]" />
                        <span className="break-all">
                          {u.email || 'Email not available'}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-[#718589]">
                        <Code2 className="h-3.5 w-3.5 shrink-0 text-[#20CFCB]" />
                        <span>{u.domain || 'General'}</span>
                      </div>
                    </div>

                    {streak && (
                      <div className="mt-3 flex items-center justify-between rounded-xl bg-[#E8FAF9] px-3 py-2">
                        <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#123F46]">
                          <Flame className="h-3.5 w-3.5 text-orange-500" />
                          Current streak
                        </span>

                        <span className="text-xs font-bold text-[#123F46]">
                          {streak.currentStreak}d
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </GlassCard>
      </div>
    </div>
  );
}
