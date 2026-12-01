
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
    CalendarDays,
    Users,
    Sun,
    Moon,
    CheckCircle2,
    Clock,
    XCircle,
    Search,
    RefreshCw,
    Mail,
    Code2,
    ClipboardCheck,
    AlertTriangle,
} from 'lucide-react';

import InteractiveBackground from '../../components/common/InteractiveBackground';
import GlassCard from '../../components/common/GlassCard';
import api from '../../services/api';

// Get today's date in local YYYY-MM-DD format
const getToday = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

const formatTime = (dateTime) => {
    if (!dateTime) return null;

    return new Date(dateTime).toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
    });
};

const formatDate = (date) => {
    if (!date) return '';

    return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
    });
};

const statusConfig = {
    SUBMITTED: {
        label: 'Submitted',
        className: 'bg-emerald-100 text-emerald-700',
        icon: CheckCircle2,
    },
    LATE: {
        label: 'Submitted Late',
        className: 'bg-amber-100 text-amber-700',
        icon: AlertTriangle,
    },
    PENDING: {
        label: 'Pending',
        className: 'bg-slate-100 text-slate-600',
        icon: Clock,
    },
    MISSED: {
        label: 'Missed',
        className: 'bg-rose-100 text-rose-700',
        icon: XCircle,
    },
};

function StatusBadge({ status, submittedAt }) {
    const config = statusConfig[status] || statusConfig.PENDING;
    const Icon = config.icon;

    return (
        <div className="flex flex-col items-start gap-1">
            <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[10px] font-bold sm:text-xs ${config.className}`}
            >
                <Icon className="h-3.5 w-3.5" />
                {config.label}
            </span>

            {submittedAt && (
                <span className="pl-1 text-[10px] text-[#718589]">
                    {formatTime(submittedAt)}
                </span>
            )}
        </div>
    );
}

function StatCard({ title, value, icon: Icon, accent }) {
    return (
        <GlassCard hover className="min-w-0 p-3 sm:p-5">
            <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-semibold uppercase leading-tight text-[#718589] sm:text-xs">
                    {title}
                </span>

                <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${accent}`}>
                    <Icon className="h-5 w-5" />
                </div>
            </div>

            <p className="mt-3 text-2xl font-bold text-[#183438] sm:text-3xl">
                {value ?? 0}
            </p>
        </GlassCard>
    );
}

export default function AdminDailyReportPage() {
    const [selectedDate, setSelectedDate] = useState(getToday);
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [search, setSearch] = useState('');

    const loadReports = useCallback(async (date = selectedDate) => {
        if (!date) return;

        setLoading(true);
        setError('');

        try {
            const response = await api.get(
                `/admin/reports/daily?date=${date}`
            );

            setData(response.data);
        } catch (err) {
            console.error('Daily reports loading failed:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load daily SOD/EOD reports. Please try again.'
            );
        } finally {
            setLoading(false);
        }
    }, [selectedDate]);

    useEffect(() => {
        loadReports(selectedDate);
    }, [selectedDate, loadReports]);

    const filteredEmployees = useMemo(() => {
        const query = search.trim().toLowerCase();

        if (!query) return data?.employees || [];

        return (data?.employees || []).filter((employee) =>
            `${employee.fullName || ''} ${employee.email || ''} ${employee.domain || ''}`
                .toLowerCase()
                .includes(query)
        );
    }, [data, search]);

    const sodStats = [
        {
            title: 'SOD Submitted',
            value: data?.sodSubmitted,
            icon: CheckCircle2,
            accent: 'bg-emerald-100 text-emerald-700',
        },
        {
            title: 'SOD Pending',
            value: data?.sodPending,
            icon: Clock,
            accent: 'bg-slate-100 text-slate-600',
        },
        {
            title: 'SOD Missed',
            value: data?.sodMissed,
            icon: XCircle,
            accent: 'bg-rose-100 text-rose-700',
        },
    ];

    const eodStats = [
        {
            title: 'EOD Submitted',
            value: data?.eodSubmitted,
            icon: CheckCircle2,
            accent: 'bg-emerald-100 text-emerald-700',
        },
        {
            title: 'EOD Pending',
            value: data?.eodPending,
            icon: Clock,
            accent: 'bg-slate-100 text-slate-600',
        },
        {
            title: 'EOD Missed',
            value: data?.eodMissed,
            icon: XCircle,
            accent: 'bg-rose-100 text-rose-700',
        },
    ];

    return (
        <div className="relative isolate min-h-screen">
            <InteractiveBackground />

            <div className="relative z-10 space-y-5 p-3 sm:space-y-7 sm:p-5 lg:space-y-8 lg:p-8">

                {/* PAGE HEADER */}
                <GlassCard className="flex flex-col justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5">
                    <div className="min-w-0">
                        <div className="flex items-center gap-2">
                            <CalendarDays className="h-5 w-5 text-[#20CFCB]" />

                            <h2 className="text-base font-bold text-[#183438] sm:text-lg">
                                Daily SOD/EOD Tracker
                            </h2>
                        </div>

                        <p className="mt-1 text-xs text-[#718589]">
                            Monitor employee daily report submissions and attendance.
                        </p>

                        {data && (
                            <p className="mt-2 text-xs font-medium text-[#20CFCB]">
                                Reporting Date: {formatDate(data.date)}
                            </p>
                        )}
                    </div>

                    <div className="flex w-full items-center gap-2 sm:w-auto">
                        <input
                            type="date"
                            value={selectedDate}
                            onChange={(e) => setSelectedDate(e.target.value)}
                            className="input-aqua min-w-0 flex-1 sm:winput"
                        />

                        <button
                            onClick={() => loadReports(selectedDate)}
                            disabled={loading}
                            title="Refresh daily reports"
                            className="btn-ghost-aqua shrink-0 p-2.5"
                        >
                            <RefreshCw
                                className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                            />
                        </button>
                    </div>
                </GlassCard>

                {/* TOTAL EMPLOYEES */}
                <GlassCard className="flex items-center justify-between gap-3 p-4 sm:p-5">
                    <div>
                        <p className="text-xs font-semibold uppercase text-[#718589]">
                            Total Active Employees
                        </p>

                        <p className="mt-2 text-3xl font-bold text-[#183438]">
                            {data?.totalEmployees ?? 0}
                        </p>
                    </div>

                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-[#E8FAF9] text-[#20CFCB]">
                        <Users className="h-6 w-6" />
                    </div>
                </GlassCard>

                {/* ERROR MESSAGE */}
                {error && (
                    <GlassCard className="border border-rose-200 p-4">
                        <div className="flex items-center gap-2 text-sm font-medium text-rose-700">
                            <AlertTriangle className="h-5 w-5 shrink-0" />
                            {error}
                        </div>

                        <button
                            onClick={() => loadReports(selectedDate)}
                            className="mt-3 text-xs font-bold text-[#20CFCB]"
                        >
                            Try again
                        </button>
                    </GlassCard>
                )}

                {/* SOD STATISTICS */}
                <section className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Sun className="h-5 w-5 text-amber-500" />
                        <h3 className="text-sm font-bold text-[#183438] sm:text-base">
                            Start of Day (SOD) Statistics
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                        {sodStats.map((stat) => (
                            <StatCard key={stat.title} {...stat} />
                        ))}
                    </div>
                </section>

                {/* EOD STATISTICS */}
                <section className="space-y-3">
                    <div className="flex items-center gap-2">
                        <Moon className="h-5 w-5 text-sky-500" />
                        <h3 className="text-sm font-bold text-[#183438] sm:text-base">
                            End of Day (EOD) Statistics
                        </h3>
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3 sm:gap-4">
                        {eodStats.map((stat) => (
                            <StatCard key={stat.title} {...stat} />
                        ))}
                    </div>
                </section>

                {/* EMPLOYEE REPORT TABLE */}
                <GlassCard className="min-w-0 p-4 sm:p-6">
                    <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <div className="flex items-center gap-2">
                                <ClipboardCheck className="h-5 w-5 text-[#20CFCB]" />

                                <h3 className="text-base font-bold text-[#183438]">
                                    Employee Submission Details
                                </h3>
                            </div>

                            <p className="mt-1 text-xs text-[#718589]">
                                Individual SOD and EOD submission status for the selected date.
                            </p>
                        </div>

                        <span className="w-fit rounded-full bg-[#E8FAF9] px-3 py-1.5 text-xs font-semibold text-[#123F46]">
                            {filteredEmployees.length} Employees
                        </span>
                    </div>

                    {/* SEARCH */}
                    <div className="relative mb-5">
                        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718589]" />

                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search employee by name, email or domain..."
                            className="input-aqua w-full pl-10 chat-message-input"
                        />
                    </div>

                    {loading && !data ? (
                        <div className="py-12 text-center text-sm text-[#718589]">
                            <RefreshCw className="mx-auto mb-3 h-6 w-6 animate-spin text-[#20CFCB]" />
                            Loading daily employee reports...
                        </div>
                    ) : !loading && !error && filteredEmployees.length === 0 ? (
                        <div className="rounded-xl bg-[#F5FBFB] px-4 py-10 text-center">
                            <Users className="mx-auto mb-2 h-8 w-8 text-[#20CFCB]" />

                            <p className="text-sm font-semibold text-[#183438]">
                                No employees found
                            </p>

                            <p className="mt-1 text-xs text-[#718589]">
                                Try another search or select a different date.
                            </p>
                        </div>
                    ) : (
                        <>
                            {/* DESKTOP TABLE */}
                            <div className="hidden overflow-x-auto rounded-xl border border-[#20CFCB]/20 md:block">
                                <table className="w-full min-w-[750px] text-left">
                                    <thead className="bg-[#E8FAF9]">
                                        <tr className="text-[11px] font-bold uppercase text-[#123F46]">
                                            <th className="px-4 py-4">Employee</th>
                                            <th className="px-4 py-4">Domain</th>
                                            <th className="px-4 py-4">SOD Status</th>
                                            <th className="px-4 py-4">EOD Status</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y divide-[#20CFCB]/10">
                                        {filteredEmployees.map((employee) => (
                                            <tr
                                                key={employee.userId}
                                                className="transition hover:bg-[#E8FAF9]/40"
                                            >
                                                <td className="px-4 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#123F46] text-sm font-bold text-[#63E6E2]">
                                                            {employee.fullName?.charAt(0)?.toUpperCase() || 'U'}
                                                        </div>

                                                        <div className="min-w-0">
                                                            <p className="text-sm font-bold text-[#183438]">
                                                                {employee.fullName || 'Unnamed Employee'}
                                                            </p>

                                                            <p className="mt-1 flex items-center gap-1 text-xs text-[#718589]">
                                                                <Mail className="h-3 w-3 shrink-0" />
                                                                {employee.email || 'Email unavailable'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#718589]">
                                                        <Code2 className="h-3.5 w-3.5 text-[#20CFCB]" />
                                                        {employee.domain || 'General'}
                                                    </span>
                                                </td>

                                                <td className="px-4 py-4">
                                                    <StatusBadge
                                                        status={employee.sodStatus}
                                                        submittedAt={employee.sodSubmittedAt}
                                                    />
                                                </td>

                                                <td className="px-4 py-4">
                                                    <StatusBadge
                                                        status={employee.eodStatus}
                                                        submittedAt={employee.eodSubmittedAt}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            {/* MOBILE EMPLOYEE CARDS */}
                            <div className="grid grid-cols-1 gap-3 md:hidden">
                                {filteredEmployees.map((employee) => (
                                    <div
                                        key={employee.userId}
                                        className="rounded-xl border border-[#20CFCB]/20 bg-white/70 p-4"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#123F46] text-sm font-bold text-[#63E6E2]">
                                                {employee.fullName?.charAt(0)?.toUpperCase() || 'U'}
                                            </div>

                                            <div className="min-w-0">
                                                <p className="break-words text-sm font-bold text-[#183438]">
                                                    {employee.fullName || 'Unnamed Employee'}
                                                </p>

                                                <p className="mt-1 break-all text-xs text-[#718589]">
                                                    {employee.email || 'Email unavailable'}
                                                </p>

                                                <p className="mt-1 flex items-center gap-1 text-[10px] text-[#718589]">
                                                    <Code2 className="h-3 w-3" />
                                                    {employee.domain || 'General'}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="mt-4 grid grid-cols-2 gap-3 border-t border-[#20CFCB]/15 pt-3">
                                            <div>
                                                <p className="mb-2 text-[10px] font-bold uppercase text-[#718589]">
                                                    Start of Day
                                                </p>

                                                <StatusBadge
                                                    status={employee.sodStatus}
                                                    submittedAt={employee.sodSubmittedAt}
                                                />
                                            </div>

                                            <div>
                                                <p className="mb-2 text-[10px] font-bold uppercase text-[#718589]">
                                                    End of Day
                                                </p>

                                                <StatusBadge
                                                    status={employee.eodStatus}
                                                    submittedAt={employee.eodSubmittedAt}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    <div className="mt-5 flex flex-wrap items-center gap-3 border-t border-[#20CFCB]/10 pt-4 text-[10px] text-[#718589] sm:text-xs">
                        <span className="font-semibold">Status guide:</span>

                        <span className="flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-emerald-500" />
                            Submitted
                        </span>

                        <span className="flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-amber-500" />
                            Late
                        </span>

                        <span className="flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-slate-400" />
                            Pending
                        </span>

                        <span className="flex items-center gap-1">
                            <span className="h-2 w-2 rounded-full bg-rose-500" />
                            Missed
                        </span>
                    </div>
                </GlassCard>
            </div>
        </div>
    );
}
