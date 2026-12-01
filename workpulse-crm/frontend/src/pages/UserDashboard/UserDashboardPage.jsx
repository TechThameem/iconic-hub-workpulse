import React, { useEffect, useState } from 'react';
import EmployeeDashboardBackground from '../../components/common/EmployeeDashboardBackground';
import { Link } from 'react-router-dom';
import {
  Flame,
  Sun,
  Moon,
  CheckCircle2,
  Clock,
  ListTodo,
  TrendingUp,
  ArrowRight,
  Calendar,
} from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import StatusBadge from '../../components/common/StatusBadge';
import api from '../../services/api';

export default function UserDashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/dashboard/user')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex h-64 items-center justify-center text-sm text-[#718589]">
        Loading your WorkPulse dashboard...
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="bg-teal-700/50 p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Welcome Banner */}
      <GlassCard className="bg-gradient-to-r from-[#123F46] to-[#1a5660] p-6 text-white">
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#63E6E2]">
              <Calendar className="h-4 w-4" />
              <span>{data.currentDate}</span>
            </div>
            <h2 className="mt-1 text-2xl font-bold">Welcome back, {data.fullName}</h2>
            <p className="mt-1 text-sm text-white/80">
              Stay consistent with your Start of Day plan and on-time End of Day reports.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link to="/sod" className="btn-aqua">
              <Sun className="h-4 w-4" />
              Today&apos;s SOD
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              to="/eod"
              className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-white/20"
            >
              <Moon className="h-4 w-4 text-[#63E6E2]" />
              Today&apos;s EOD
            </Link>
          </div>
        </div>
      </GlassCard>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <GlassCard hover className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[#718589]">Current Streak</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
              <Flame className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#183438]">{data.currentStreak}</span>
            <span className="text-xs text-[#718589]">days (Best: {data.longestStreak})</span>
          </div>
        </GlassCard>

        <GlassCard hover className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[#718589]">Today&apos;s Status</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8FAF9] text-[#20CFCB]">
              <Clock className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#718589]">SOD:</span>
              <StatusBadge status={data.todaySodStatus} />
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#718589]">EOD:</span>
              <StatusBadge status={data.todayEodStatus} />
            </div>
          </div>
        </GlassCard>

        <GlassCard hover className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[#718589]">Today&apos;s Tasks</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8FAF9] text-[#123F46]">
              <ListTodo className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#183438]">{data.plannedTaskCount}</span>
            <span className="text-xs text-[#718589]">
              planned · {data.completedTaskCount} done · {data.pendingTaskCount} pending
            </span>
          </div>
        </GlassCard>

        <GlassCard hover className="p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase text-[#718589]">On-Time Rate</span>
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-100 text-emerald-600">
              <TrendingUp className="h-5 w-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="text-3xl font-bold text-[#183438]">{data.onTimePercentage}%</span>
            <span className="text-xs text-[#718589]">
              {data.totalOnTimeCount} on-time · {data.totalLateCount} late
            </span>
          </div>
        </GlassCard>
      </div>

      {/* Recent Activity */}
      <GlassCard className="p-6">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="text-base font-semibold text-[#183438]">Recent Activity</h3>
          <Link to="/reports" className="text-xs font-semibold text-[#20CFCB] hover:text-[#123F46]">
            View All Reports
          </Link>
        </div>

        {data.recentActivity.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[#20CFCB]/30 py-8 text-center text-sm text-[#718589]">
            No SOD or EOD activity recorded yet. Start by planning your tasks in Start of Day!
          </div>
        ) : (
          <div className="divide-y divide-[#20CFCB]/15">
            {data.recentActivity.map((item, idx) => (
              <div key={idx} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#E8FAF9] text-[#123F46]">
                    {item.type === 'SOD' ? <Sun className="h-4 w-4" /> : <CheckCircle2 className="h-4 w-4" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-[#183438]">{item.title}</p>
                    <p className="text-xs text-[#718589]">{item.date}</p>
                  </div>
                </div>
                <StatusBadge status={item.status} />
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
