
import React, { useEffect, useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  Search,
  UserPlus,
  KeyRound,
  Trash2,
  Download,
  Flame,
  Edit3,
  Power,
  Copy,
  Mail,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  AlertCircle,
  ArrowLeft,
  RefreshCw,
  Users,
  UserRound,
} from 'lucide-react';

import GlassCard from '../../components/common/GlassCard';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export default function UserManagementPage() {
  const { addToast } = useToast();

  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedUserId, setSelectedUserId] = useState(null);
  const [overview, setOverview] = useState(null);

  const [loadingList, setLoadingList] = useState(true);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const [addModal, setAddModal] = useState(false);
  const [addForm, setAddForm] = useState({
    fullName: '',
    email: '',
    domain: 'Java',
    role: 'USER',
  });

  const [editModal, setEditModal] = useState(false);
  const [editForm, setEditForm] = useState({
    fullName: '',
    domain: '',
    active: true,
  });

  const [tempPwdModal, setTempPwdModal] = useState(null);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  const [selectedReport, setSelectedReport] = useState(null);
  const [loadingReport, setLoadingReport] = useState(false);
  const [downloadingPdf, setDownloadingPdf] = useState(false);

  // LOAD USERS
  // Does not automatically select the first user.
  const loadUsers = async (q = '') => {
    setLoadingList(true);

    try {
      const param = q
        ? `&search=${encodeURIComponent(q)}`
        : '';

      const { data } = await api.get(
        `/admin/users?size=100${param}`
      );

      setUsers(data.content || []);
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Could not load users',
        'error'
      );
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  // LOAD SELECTED EMPLOYEE OVERVIEW
  useEffect(() => {
    if (!selectedUserId) {
      setOverview(null);
      setLoadingDetail(false);
      return;
    }

    let cancelled = false;

    setOverview(null);
    setLoadingDetail(true);

    api
      .get(`/admin/employees/${selectedUserId}/overview`)
      .then((res) => {
        if (!cancelled) {
          setOverview(res.data);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setOverview(null);
          addToast(
            err.response?.data?.message ||
            'Could not load employee details',
            'error'
          );
        }
      })
      .finally(() => {
        if (!cancelled) {
          setLoadingDetail(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedUserId]);

  // OPEN EMPLOYEE DETAILS
  const handleOpenUser = (userId) => {
    setSelectedReport(null);
    setSelectedUserId(userId);
  };

  // BACK TO EMPLOYEE LIST
  const handleBackToUsers = () => {
    setSelectedUserId(null);
    setOverview(null);
    setSelectedReport(null);
    setLoadingDetail(false);
  };

  // VIEW FULL SOD OR EOD REPORT
  const handleViewReport = async (report, type) => {
    if (!selectedUserId || !report?.id) {
      addToast('Report information is missing', 'error');
      return;
    }

    setSelectedReport(null);
    setLoadingReport(true);

    try {
      const endpoint =
        type === 'SOD'
          ? `/sod/user/${selectedUserId}?page=0&size=100`
          : `/eod/user/${selectedUserId}?page=0&size=100`;

      const { data } = await api.get(endpoint);

      const reports = data.content || [];

      const fullReport = reports.find(
        (item) => String(item.id) === String(report.id)
      );

      if (!fullReport) {
        addToast(
          'Could not find this report in employee history',
          'error'
        );
        return;
      }

      setSelectedReport({
        type,
        data: fullReport,
      });
    } catch (err) {
      addToast(
        err.response?.data?.message ||
        `Could not load ${type} report`,
        'error'
      );
    } finally {
      setLoadingReport(false);
    }
  };

  // ADD USER
  const handleAddUser = async (e) => {
    e.preventDefault();

    try {
      const { data } = await api.post('/admin/users', addForm);

      setAddModal(false);

      setAddForm({
        fullName: '',
        email: '',
        domain: 'Java',
        role: 'USER',
      });

      setTempPwdModal({
        userId: data.user.id,
        email: data.user.email,
        temporaryPassword: data.temporaryPassword,
      });

      addToast('User created successfully!', 'success');

      await loadUsers(search);
      handleOpenUser(data.user.id);
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Failed to create user',
        'error'
      );
    }
  };

  // UPDATE USER
  const handleUpdateUser = async (e) => {
    e.preventDefault();

    try {
      await api.put(
        `/admin/users/${selectedUserId}`,
        editForm
      );

      setEditModal(false);
      addToast('User updated!', 'success');

      await loadUsers(search);

      const res = await api.get(
        `/admin/employees/${selectedUserId}/overview`
      );

      setOverview(res.data);
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Failed to update user',
        'error'
      );
    }
  };

  // ACTIVATE / DEACTIVATE
  const handleToggleActive = async () => {
    if (!overview?.user) return;

    const u = overview.user;

    try {
      await api.put(`/admin/users/${u.id}`, {
        fullName: u.fullName,
        domain: u.domain || 'General',
        active: !u.active,
      });

      addToast(
        u.active ? 'User deactivated' : 'User activated',
        'info'
      );

      await loadUsers(search);

      const res = await api.get(
        `/admin/employees/${u.id}/overview`
      );

      setOverview(res.data);
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Action failed',
        'error'
      );
    }
  };

  // GENERATE TEMPORARY PASSWORD
  const handleGenerateTempPwd = async () => {
    try {
      const { data } = await api.post(
        `/admin/users/${selectedUserId}/temporary-password`
      );

      setTempPwdModal({
        userId: data.userId,
        email: data.email,
        temporaryPassword: data.temporaryPassword,
      });

      addToast('Temporary password generated', 'success');
    } catch (err) {
      addToast(
        err.response?.data?.message ||
        'Could not generate password',
        'error'
      );
    }
  };

  // SEND TEMPORARY PASSWORD EMAIL
  const handleSendTempPasswordEmail = async () => {
    if (
      !tempPwdModal?.userId ||
      !tempPwdModal?.temporaryPassword
    ) {
      addToast(
        'Temporary password details are missing',
        'error'
      );
      return;
    }

    setSendingEmail(true);

    try {
      await api.post(
        `/admin/users/${tempPwdModal.userId}/temporary-password/send-email`,
        {
          temporaryPassword: tempPwdModal.temporaryPassword,
        }
      );

      addToast(
        `Temporary password sent to ${tempPwdModal.email}`,
        'success'
      );
    } catch (err) {
      addToast(
        err.response?.data?.message ||
        'Failed to send temporary password email',
        'error'
      );
    } finally {
      setSendingEmail(false);
    }
  };

  // DELETE USER
  const handleDeleteUser = async () => {
    if (!selectedUserId) return;

    try {
      await api.delete(`/admin/users/${selectedUserId}`);

      setDeleteConfirm(false);
      handleBackToUsers();

      addToast('User deleted', 'info');

      await loadUsers(search);
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Could not delete user',
        'error'
      );
    }
  };

  // DOWNLOAD RESUME
  const handleDownloadResume = async (userId, filename) => {
    try {
      const res = await api.get(
        `/resumes/${userId}/download`,
        { responseType: 'blob' }
      );

      const url = window.URL.createObjectURL(
        new Blob([res.data])
      );

      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        filename || 'resume.pdf'
      );

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch {
      addToast('Could not download resume', 'error');
    }
  };

  // DOWNLOAD EMPLOYEE SUMMARY PDF
  // Uses the employee overview already loaded on this page.
  // No passwords, credentials, or private authentication data are included.
  const handleDownloadEmployeePdf = () => {
    if (!overview?.user) {
      addToast('Employee information is not available', 'error');
      return;
    }

    setDownloadingPdf(true);

    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 16;
      const contentWidth = pageWidth - margin * 2;
      let y = 18;

      const addPageIfNeeded = (requiredHeight = 10) => {
        if (y + requiredHeight > pageHeight - 16) {
          doc.addPage();
          y = 18;
        }
      };

      const addSection = (heading) => {
        addPageIfNeeded(15);
        y += 3;
        doc.setFillColor(232, 250, 249);
        doc.roundedRect(margin, y - 5, contentWidth, 9, 2, 2, 'F');
        doc.setTextColor(18, 63, 70);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10);
        doc.text(heading, margin + 3, y + 1);
        y += 10;
      };

      const addField = (label, value) => {
        const safeValue =
          value === null || value === undefined || value === ''
            ? 'Not provided'
            : String(value);

        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9);
        const valueLines = doc.splitTextToSize(
          safeValue,
          contentWidth - 35
        );

        const lineHeight = 4.5;
        const requiredHeight = Math.max(5, valueLines.length * lineHeight);
        addPageIfNeeded(requiredHeight);

        doc.setFont('helvetica', 'bold');
        doc.setTextColor(18, 63, 70);
        doc.text(`${label}:`, margin, y);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(65, 82, 85);
        doc.text(valueLines, margin + 35, y);
        y += requiredHeight + 1.5;
      };

      const addReportSummary = (type, report) => {
        const hasSubmissionTime =
          type === 'EOD' && Boolean(report?.submittedAt);
        addPageIfNeeded(hasSubmissionTime ? 18 : 13);

        const reportDate = report?.reportDate || 'Date not available';
        const status = report?.status || 'Not available';
        const details =
          type === 'SOD'
            ? `${report?.tasks?.length || 0} planned task(s)`
            : `${report?.completionPercentage ?? 0}% completion`;

        doc.setFont('helvetica', 'bold');
        doc.setFontSize(9);
        doc.setTextColor(18, 63, 70);
        doc.text(`${reportDate}  |  ${status}`, margin + 2, y);

        doc.setFont('helvetica', 'normal');
        doc.setTextColor(90, 108, 111);
        doc.text(details, margin + 2, y + 5);

        if (hasSubmissionTime) {
          doc.text(
            `Submitted: ${new Date(report.submittedAt).toLocaleString()}`,
            margin + 2,
            y + 10
          );
          y += 16;
        } else {
          y += 11;
        }
      };

      const user = overview.user;
      const profile = overview.candidateProfile || {};

      // Document heading
      doc.setFillColor(18, 63, 70);
      doc.roundedRect(margin, y, contentWidth, 22, 3, 3, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(16);
      doc.text('ICONIC HUB WORKPULSE', margin + 5, y + 8);
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text('Employee Summary Report', margin + 5, y + 15);
      y += 29;

      doc.setTextColor(100, 115, 118);
      doc.setFontSize(8);
      doc.text(
        `Generated: ${new Date().toLocaleString()}`,
        margin,
        y
      );
      y += 7;

      addSection('EMPLOYEE PROFILE');
      addField('Employee ID', user.id);
      addField('Full Name', user.fullName);
      addField('Email', user.email);
      addField('Domain', user.domain || 'General');
      addField('Role', user.role);
      addField('Account Status', user.active ? 'Active' : 'Inactive');
      addField('Phone', profile.phone);
      addField('LinkedIn', profile.linkedinUrl);

      addSection('PERFORMANCE SUMMARY');
      addField('Current Streak', `${overview.currentStreak ?? 0} day(s)`);
      addField('Longest Streak', `${overview.longestStreak ?? 0} day(s)`);
      addField('On-Time Submissions', overview.totalOnTimeCount ?? 0);

      addSection('RECENT SOD REPORTS');
      const sodReports = overview.recentSods || [];
      if (sodReports.length === 0) {
        addField('SOD History', 'No SOD reports available');
      } else {
        sodReports.forEach((report) => addReportSummary('SOD', report));
      }

      addSection('RECENT EOD REPORTS');
      const eodReports = overview.recentEods || [];
      if (eodReports.length === 0) {
        addField('EOD History', 'No EOD reports available');
      } else {
        eodReports.forEach((report) => addReportSummary('EOD', report));
      }

      // Footer on every page
      const pageCount = doc.internal.getNumberOfPages();
      for (let page = 1; page <= pageCount; page += 1) {
        doc.setPage(page);
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(8);
        doc.setTextColor(130, 145, 148);
        doc.text(
          'ICONIC HUB WORKPULSE  |  Employee Summary',
          margin,
          pageHeight - 8
        );
        doc.text(
          `Page ${page} of ${pageCount}`,
          pageWidth - margin,
          pageHeight - 8,
          { align: 'right' }
        );
      }

      const safeName = (user.fullName || 'employee')
        .trim()
        .replace(/[^a-z0-9]+/gi, '-')
        .replace(/^-|-$/g, '')
        .toLowerCase();

      doc.save(`workpulse-${safeName || 'employee'}-summary.pdf`);
      addToast('Employee summary PDF downloaded', 'success');
    } catch (err) {
      console.error('Employee PDF generation failed:', err);
      addToast('Could not generate employee PDF', 'error');
    } finally {
      setDownloadingPdf(false);
    }
  };

  return (
    <div className="w-full min-w-0">

      {/* =====================================================
          EMPLOYEE LIST VIEW
          Displayed when no employee is selected.
      ====================================================== */}
      {!selectedUserId && (
        <GlassCard className="flex h-[calc(100dvh-9rem)] min-h-[420px] w-full min-w-0 flex-col overflow-hidden">

          {/* LIST HEADER */}
          <div className="shrink-0 space-y-4 border-b border-[#20CFCB]/20 p-4 sm:p-5">

            <div className="flex flex-wrap items-center justify-between gap-3">

              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#E8FAF9] text-[#123F46]">
                  <Users className="h-5 w-5" />
                </div>

                <div className="min-w-0">
                  <h2 className="text-base font-bold text-[#183438] sm:text-lg">
                    Employee Management
                  </h2>

                  <p className="text-xs text-[#718589]">
                    {users.length} employee(s) registered
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                <button
                  type="button"
                  onClick={() => loadUsers(search)}
                  disabled={loadingList}
                  title="Refresh employees"
                  className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#20CFCB]/20 bg-white text-[#123F46] transition hover:bg-[#E8FAF9] disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-4 w-4 ${loadingList ? 'animate-spin' : ''}`}
                  />
                </button>

                <button
                  type="button"
                  onClick={() => setAddModal(true)}
                  className="btn-aqua px-3 py-2 text-xs sm:px-4 sm:text-sm"
                >
                  <UserPlus className="h-4 w-4" />
                  <span>Add User</span>
                </button>
              </div>
            </div>

            {/* SEARCH */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718589]" />

              <input
                type="text"
                value={search}
                onChange={(e) => {
                  const value = e.target.value;
                  setSearch(value);
                  loadUsers(value);
                }}
                placeholder="Search name, email, domain..."
                className="input-aqua w-full py-3 pl-10 pr-4 text-sm chat-message-input"
              />
            </div>
          </div>

          {/* EMPLOYEE COUNT */}
          <div className="flex shrink-0 items-center justify-between border-b border-[#20CFCB]/10 bg-[#F5FBFB] px-4 py-2.5">
            <p className="text-xs font-semibold text-[#123F46]">
              ALL EMPLOYEES
            </p>

            <span className="rounded-full bg-[#E8FAF9] px-2.5 py-1 text-[10px] font-bold text-[#123F46]">
              {users.length} TOTAL
            </span>
          </div>

          {/* EMPLOYEE LIST */}
          <div className="min-h-0 flex-1 divide-y divide-[#20CFCB]/10 overflow-y-auto">

            {loadingList ? (
              <div className="flex h-full flex-col items-center justify-center gap-3 p-8">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-[#20CFCB]/20 border-t-[#20CFCB]" />

                <p className="text-sm text-[#718589]">
                  Loading employees...
                </p>
              </div>
            ) : users.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center p-8 text-center">

                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8FAF9] text-[#20AFAE]">
                  <Users className="h-8 w-8" />
                </div>

                <h3 className="text-sm font-bold text-[#123F46]">
                  No employees found
                </h3>

                <p className="mt-1 max-w-xs text-xs text-[#718589]">
                  {search
                    ? 'Try another search term.'
                    : 'Create your first employee account to get started.'}
                </p>

                {!search && (
                  <button
                    type="button"
                    onClick={() => setAddModal(true)}
                    className="btn-aqua mt-4"
                  >
                    <UserPlus className="h-4 w-4" />
                    Add First User
                  </button>
                )}
              </div>
            ) : (
              users.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => handleOpenUser(u.id)}
                  className="group flex w-full min-w-0 items-center gap-3 px-4 py-4 text-left transition-colors hover:bg-[#F5FBFB] active:bg-[#E8FAF9] sm:px-5"
                >
                  {/* AVATAR */}
                  <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#123F46] text-base font-bold text-[#63E6E2]">
                    {u.fullName?.charAt(0)?.toUpperCase() || '?'}

                    <span
                      className={`absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-white ${u.active
                        ? 'bg-emerald-500'
                        : 'bg-slate-400'
                        }`}
                    />
                  </div>

                  {/* USER INFO */}
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-center justify-between gap-2">
                      <p className="truncate text-sm font-bold text-[#183438]">
                        {u.fullName || 'Unnamed User'}
                      </p>

                      <span className="shrink-0 rounded-md bg-[#E8FAF9] px-2 py-1 text-[9px] font-bold text-[#123F46] sm:text-[10px]">
                        {u.role}
                      </span>
                    </div>

                    <p className="mt-1 truncate text-xs text-[#718589]">
                      {u.domain || u.email || 'No domain specified'}
                    </p>

                    <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span
                        className={`text-[10px] font-semibold ${u.active
                          ? 'text-emerald-600'
                          : 'text-slate-500'
                          }`}
                      >
                        {u.active ? 'Active' : 'Inactive'}
                      </span>

                      {u.lastActiveAt && (
                        <>
                          <span className="text-[10px] text-[#A0ADB0]">
                            •
                          </span>

                          <span className="text-[10px] text-[#718589]">
                            Last active:{' '}
                            {new Date(
                              u.lastActiveAt
                            ).toLocaleDateString()}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* ARROW */}
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#718589] transition group-hover:bg-[#E8FAF9] group-hover:text-[#123F46]">
                    <ArrowLeft className="h-4 w-4 rotate-180" />
                  </div>
                </button>
              ))
            )}
          </div>
        </GlassCard>
      )}

      {/* =====================================================
          EMPLOYEE DETAILS VIEW
          Displayed after clicking an employee.
      ====================================================== */}
      {selectedUserId && (
        <GlassCard className="flex h-[calc(100dvh-9rem)] min-h-[420px] w-full min-w-0 flex-col overflow-hidden">

          {/* DETAILS TOP BAR */}
          <div className="flex shrink-0 items-center gap-3 border-b border-[#20CFCB]/20 bg-white/80 p-3 sm:p-4">

            <button
              type="button"
              onClick={handleBackToUsers}
              aria-label="Back to employee list"
              title="Back to employees"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#20CFCB]/20 bg-[#F5FBFB] text-[#123F46] transition hover:bg-[#E8FAF9] active:scale-95"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-[#20AFAE]">
                Employee Management
              </p>

              <h2 className="truncate text-sm font-bold text-[#123F46] sm:text-base">
                Employee Details
              </h2>
            </div>

            <button
              type="button"
              onClick={() => {
                loadUsers(search);
                if (selectedUserId) {
                  api
                    .get(`/admin/employees/${selectedUserId}/overview`)
                    .then((res) => setOverview(res.data))
                    .catch((err) =>
                      addToast(
                        err.response?.data?.message ||
                        'Could not refresh employee details',
                        'error'
                      )
                    );
                }
              }}
              title="Refresh details"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#20CFCB]/20 bg-white text-[#123F46] transition hover:bg-[#E8FAF9]"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

          {/* DETAILS CONTENT */}
          <div className="min-h-0 flex-1 overflow-y-auto p-3 sm:p-5 lg:p-6">

            {loadingDetail ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center gap-3">
                <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#20CFCB]/20 border-t-[#20CFCB]" />

                <p className="text-sm text-[#718589]">
                  Loading employee details...
                </p>
              </div>
            ) : !overview ? (
              <div className="flex min-h-[300px] flex-col items-center justify-center text-center">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8FAF9] text-[#20AFAE]">
                  <UserRound className="h-8 w-8" />
                </div>

                <h3 className="text-sm font-bold text-[#123F46]">
                  Employee details unavailable
                </h3>

                <p className="mt-1 max-w-xs text-xs text-[#718589]">
                  The employee information could not be loaded.
                  You can go back and try again.
                </p>

                <button
                  type="button"
                  onClick={() => {
                    setSelectedUserId(null);
                    setTimeout(() => handleOpenUser(selectedUserId), 0);
                  }}
                  className="btn-aqua mt-4"
                >
                  Try Again
                </button>
              </div>
            ) : (
              <div className="space-y-6">

                {/* EMPLOYEE HEADER */}
                <div className="flex min-w-0 flex-col justify-between gap-4 border-b border-[#20CFCB]/20 pb-5 xl:flex-row xl:items-center">

                  <div className="flex min-w-0 items-center gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#123F46] text-lg font-bold text-[#63E6E2]">
                      {overview.user.fullName
                        ?.charAt(0)
                        ?.toUpperCase() || '?'}
                    </div>

                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="break-words text-lg font-bold text-[#183438] sm:text-xl">
                          {overview.user.fullName}
                        </h2>

                        <StatusBadge
                          status={
                            overview.user.active
                              ? 'ACTIVE'
                              : 'REJECTED'
                          }
                        />
                      </div>

                      <p className="break-all text-xs text-[#718589]">
                        {overview.user.email} ·{' '}
                        {overview.user.domain || 'General'}
                      </p>
                    </div>
                  </div>

                  {/* ACTION BUTTONS */}
                  <div className="flex flex-wrap gap-2">

                    <button
                      type="button"
                      onClick={handleDownloadEmployeePdf}
                      disabled={downloadingPdf}
                      className="btn-dark-teal px-3 py-2 text-xs disabled:cursor-not-allowed disabled:opacity-60"
                      title="Download employee summary as PDF"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {downloadingPdf ? 'Generating PDF...' : 'Download PDF'}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setEditForm({
                          fullName: overview.user.fullName,
                          domain: overview.user.domain || '',
                          active: overview.user.active,
                        });
                        setEditModal(true);
                      }}
                      className="btn-ghost-aqua px-3 py-2 text-xs"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={handleGenerateTempPwd}
                      className="btn-ghost-aqua px-3 py-2 text-xs"
                    >
                      <KeyRound className="h-3.5 w-3.5" />
                      Temp Password
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleActive}
                      className="btn-ghost-aqua px-3 py-2 text-xs"
                    >
                      <Power className="h-3.5 w-3.5" />
                      {overview.user.active
                        ? 'Deactivate'
                        : 'Activate'}
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteConfirm(true)}
                      className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 transition hover:bg-rose-100"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>

                {/* STREAK AND PROFILE */}
                <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">

                  {/* PERFORMANCE */}
                  <div className="flex h-full min-h-[220px] flex-col rounded-2xl border border-[#20CFCB]/20 bg-[#F5FBFB] p-4">

                    <div className="mb-4 flex items-center gap-2">
                      <Flame className="h-5 w-5 text-amber-500" />

                      <h3 className="text-sm font-bold uppercase text-[#123F46]">
                        Performance &amp; Streaks
                      </h3>
                    </div>

                    <div className="grid flex-1 grid-cols-3 gap-2 sm:gap-3">

                      {/* CURRENT STREAK */}
                      <div className="flex min-h-[130px] flex-col items-center justify-center rounded-2xl border border-[#20CFCB]/10 bg-white px-1 py-4 text-center shadow-sm sm:px-2">
                        <p className="text-3xl font-extrabold leading-none text-[#123F46] sm:text-4xl">
                          {overview.currentStreak ?? 0}
                        </p>

                        <p className="mt-3 text-[11px] font-semibold text-[#718589] sm:text-xs">
                          Current
                        </p>

                        <p className="mt-1 text-[9px] text-[#20AFAE] sm:text-[10px]">
                          Day Streak
                        </p>
                      </div>

                      {/* LONGEST STREAK */}
                      <div className="flex min-h-[130px] flex-col items-center justify-center rounded-2xl border border-[#20CFCB]/10 bg-white px-1 py-4 text-center shadow-sm sm:px-2">
                        <p className="text-3xl font-extrabold leading-none text-[#123F46] sm:text-4xl">
                          {overview.longestStreak ?? 0}
                        </p>

                        <p className="mt-3 text-[11px] font-semibold text-[#718589] sm:text-xs">
                          Longest
                        </p>

                        <p className="mt-1 text-[9px] text-[#20AFAE] sm:text-[10px]">
                          Best Streak
                        </p>
                      </div>

                      {/* ON-TIME COUNT */}
                      <div className="flex min-h-[130px] flex-col items-center justify-center rounded-2xl border border-emerald-100 bg-white px-1 py-4 text-center shadow-sm sm:px-2">
                        <p className="text-3xl font-extrabold leading-none text-emerald-600 sm:text-4xl">
                          {overview.totalOnTimeCount ?? 0}
                        </p>

                        <p className="mt-3 text-[11px] font-semibold text-[#718589] sm:text-xs">
                          On-Time
                        </p>

                        <p className="mt-1 text-[9px] text-emerald-600 sm:text-[10px]">
                          Submissions
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* CANDIDATE PROFILE */}
                  <div className="min-w-0 rounded-2xl border border-[#20CFCB]/20 bg-[#F5FBFB] p-4 text-xs">

                    <h3 className="mb-4 font-bold uppercase text-[#123F46]">
                      Candidate Profile
                    </h3>

                    <div className="space-y-3">

                      <p className="break-words">
                        <span className="font-semibold text-[#123F46]">
                          Name:
                        </span>{' '}
                        {overview.user.fullName || 'Not provided'}
                      </p>

                      <p className="break-all">
                        <span className="font-semibold text-[#123F46]">
                          Email:
                        </span>{' '}
                        {overview.user.email || 'Not provided'}
                      </p>

                      <p className="break-words">
                        <span className="font-semibold text-[#123F46]">
                          Domain:
                        </span>{' '}
                        {overview.user.domain || 'General'}
                      </p>

                      <p className="break-words">
                        <span className="font-semibold text-[#123F46]">
                          Phone:
                        </span>{' '}
                        {overview.candidateProfile?.phone || 'Not provided'}
                      </p>

                      <p className="break-words">
                        <span className="font-semibold text-[#123F46]">
                          LinkedIn:
                        </span>{' '}

                        {overview.candidateProfile?.linkedinUrl ? (
                          <a
                            href={overview.candidateProfile.linkedinUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[#20AFAE] underline hover:text-[#123F46]"
                          >
                            View Profile
                          </a>
                        ) : (
                          'Not provided'
                        )}
                      </p>

                      <div className="border-t border-[#20CFCB]/15 pt-3">
                        {overview.candidateProfile?.resume ? (
                          <button
                            type="button"
                            onClick={() =>
                              handleDownloadResume(
                                overview.user.id,
                                overview.candidateProfile.resume.originalFilename
                              )
                            }
                            className="btn-dark-teal inline-flex max-w-full items-center gap-2 px-3 py-2 text-xs"
                          >
                            <Download className="h-3.5 w-3.5 shrink-0" />

                            <span className="break-all text-left">
                              Download Resume (
                              {overview.candidateProfile.resume.originalFilename})
                            </span>
                          </button>
                        ) : (
                          <span className="text-[#718589]">
                            No resume uploaded
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                {/* RECENT SOD AND EOD REPORTS */}
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">

                  {/* SOD REPORTS */}
                  <div className="min-w-0">
                    <h3 className="mb-3 text-sm font-bold text-[#183438]">
                      Recent SOD Reports
                    </h3>

                    <div className="space-y-2">
                      {!overview.recentSods?.length ? (
                        <p className="rounded-xl bg-[#F5FBFB] p-4 text-xs text-[#718589]">
                          No SOD reports yet.
                        </p>
                      ) : (
                        overview.recentSods.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => handleViewReport(s, 'SOD')}
                            className="flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-[#20CFCB]/15 bg-white p-3 text-left text-xs transition hover:border-[#20CFCB] hover:bg-[#F5FBFB]"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#20AFAE]" />

                                <p className="truncate font-semibold text-[#183438]">
                                  {s.reportDate}
                                </p>
                              </div>

                              <p className="mt-1 text-[#718589]">
                                {s.tasks?.length || 0} task(s)
                              </p>

                              <p className="mt-1 text-[10px] font-semibold text-[#20AFAE]">
                                Click to view tasks →
                              </p>
                            </div>

                            <div className="shrink-0">
                              <StatusBadge status={s.status} />
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>

                  {/* EOD REPORTS */}
                  <div className="min-w-0">
                    <h3 className="mb-3 text-sm font-bold text-[#183438]">
                      Recent EOD Reports
                    </h3>

                    <div className="space-y-2">
                      {!overview.recentEods?.length ? (
                        <p className="rounded-xl bg-[#F5FBFB] p-4 text-xs text-[#718589]">
                          No EOD reports yet.
                        </p>
                      ) : (
                        overview.recentEods.map((e) => (
                          <button
                            key={e.id}
                            type="button"
                            onClick={() => handleViewReport(e, 'EOD')}
                            className="flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-[#20CFCB]/15 bg-white p-3 text-left text-xs transition hover:border-[#20CFCB] hover:bg-[#F5FBFB]"
                          >
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <CalendarDays className="h-3.5 w-3.5 shrink-0 text-[#20AFAE]" />

                                <p className="truncate font-semibold text-[#183438]">
                                  {e.reportDate}
                                </p>
                              </div>

                              <p className="mt-1 text-[#718589]">
                                {e.completionPercentage}% complete
                                {e.submittedAt &&
                                  ` · ${new Date(e.submittedAt).toLocaleTimeString()}`}
                              </p>

                              <p className="mt-1 text-[10px] font-semibold text-[#20AFAE]">
                                Click to view tasks →
                              </p>
                            </div>

                            <div className="shrink-0">
                              <StatusBadge status={e.status} />
                            </div>
                          </button>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </GlassCard>
      )}

      {/* =====================================================
          FULL SOD / EOD REPORT DETAILS MODAL
      ====================================================== */}
      <Modal
        open={!!selectedReport || loadingReport}
        onClose={() => {
          if (!loadingReport) setSelectedReport(null);
        }}
        title={
          selectedReport
            ? `${selectedReport.type} Report Details`
            : 'Loading Report Details'
        }
      >
        {loadingReport ? (
          <div className="py-10 text-center">
            <div className="mx-auto mb-3 h-8 w-8 animate-spin rounded-full border-4 border-[#20CFCB]/20 border-t-[#20CFCB]" />

            <p className="text-sm text-[#718589]">
              Loading employee report...
            </p>
          </div>
        ) : selectedReport && (
          <div className="max-h-[65vh] space-y-4 overflow-y-auto pr-1">

            {/* REPORT HEADER */}
            <div className="rounded-xl border border-[#20CFCB]/20 bg-[#E8FAF9] p-4">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-base font-bold text-[#123F46]">
                    {selectedReport.data.reportDate}
                  </p>

                  <p className="mt-1 break-words text-xs text-[#718589]">
                    Employee: {overview?.user?.fullName}
                  </p>
                </div>

                <StatusBadge status={selectedReport.data.status} />
              </div>

              {selectedReport.type === 'EOD' && (
                <div className="mt-3">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="font-semibold text-[#123F46]">
                      Completion
                    </span>

                    <span className="font-bold text-[#123F46]">
                      {selectedReport.data.completionPercentage}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-white">
                    <div
                      className="h-full rounded-full bg-[#20CFCB]"
                      style={{
                        width: `${selectedReport.data.completionPercentage}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* SOD TASK DETAILS */}
            {selectedReport.type === 'SOD' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-bold text-[#123F46]">
                    <FileText className="h-4 w-4" />
                    Tasks Planned
                  </h3>

                  <span className="rounded-full bg-[#E8FAF9] px-2.5 py-1 text-xs font-semibold text-[#123F46]">
                    {selectedReport.data.tasks?.length || 0} Tasks
                  </span>
                </div>

                {!selectedReport.data.tasks?.length ? (
                  <p className="rounded-xl bg-[#F5FBFB] p-4 text-center text-sm text-[#718589]">
                    No tasks were added to this SOD report.
                  </p>
                ) : (
                  selectedReport.data.tasks.map((task, index) => (
                    <div
                      key={task.id || index}
                      className="rounded-xl border border-[#20CFCB]/20 bg-white p-4"
                    >
                      <div className="flex items-start gap-3">
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-[#E8FAF9] text-xs font-bold text-[#123F46]">
                          {index + 1}
                        </span>

                        <div className="min-w-0 flex-1">
                          <p className="break-words font-semibold text-[#183438]">
                            {task.title}
                          </p>

                          {task.description && (
                            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#718589]">
                              {task.description}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="mt-3 flex flex-wrap gap-2">
                        {task.priority && (
                          <span className="rounded-lg bg-[#E8FAF9] px-2.5 py-1 text-[11px] font-semibold text-[#123F46]">
                            Priority: {task.priority}
                          </span>
                        )}

                        {task.expectedCompletionTime && (
                          <span className="rounded-lg bg-[#F5FBFB] px-2.5 py-1 text-[11px] text-[#718589]">
                            Expected: {task.expectedCompletionTime}
                          </span>
                        )}
                      </div>

                      {(task.projectDomain || task.category) && (
                        <div className="mt-2 space-y-1 text-xs text-[#718589]">
                          {task.projectDomain && (
                            <p>
                              Domain: {task.projectDomain}
                            </p>
                          )}

                          {task.category && (
                            <p>
                              Category: {task.category}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}
              </div>
            )}

            {/* EOD TASK DETAILS */}
            {selectedReport.type === 'EOD' && (
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 font-bold text-[#123F46]">
                    <CheckCircle2 className="h-4 w-4" />
                    Task Updates
                  </h3>

                  <span className="rounded-full bg-[#E8FAF9] px-2.5 py-1 text-xs font-semibold text-[#123F46]">
                    {selectedReport.data.taskUpdates?.length || 0} Tasks
                  </span>
                </div>

                {!selectedReport.data.taskUpdates?.length ? (
                  <p className="rounded-xl bg-[#F5FBFB] p-4 text-center text-sm text-[#718589]">
                    No EOD task updates available.
                  </p>
                ) : (
                  selectedReport.data.taskUpdates.map((task, index) => {
                    const completed = task.status === 'COMPLETED';

                    return (
                      <div
                        key={task.id || task.sodTaskId || index}
                        className="rounded-xl border border-[#20CFCB]/20 bg-white p-4"
                      >
                        <div className="flex items-start gap-3">
                          {completed ? (
                            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
                          ) : (
                            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />
                          )}

                          <div className="min-w-0 flex-1">
                            <p className="break-words font-semibold text-[#183438]">
                              {index + 1}. {task.taskTitle}
                            </p>

                            <p className="mt-1 text-xs text-[#718589]">
                              Priority: {task.taskPriority || 'Not specified'}
                            </p>
                          </div>

                          <div className="shrink-0">
                            <StatusBadge status={task.status} />
                          </div>
                        </div>

                        {task.notes && (
                          <div className="mt-3 rounded-lg bg-[#F5FBFB] p-3">
                            <p className="text-[11px] font-bold text-[#123F46]">
                              Employee Notes
                            </p>

                            <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#718589]">
                              {task.notes}
                            </p>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}

            {/* EOD ADDITIONAL INFORMATION */}
            {selectedReport.type === 'EOD' && (
              <div className="space-y-3">
                <h3 className="font-bold text-[#123F46]">
                  End-of-Day Summary
                </h3>

                {[
                  {
                    label: 'Work Completed',
                    value: selectedReport.data.workCompleted,
                  },
                  {
                    label: 'Challenges Faced',
                    value: selectedReport.data.challengesFaced,
                  },
                  {
                    label: 'Blockers',
                    value: selectedReport.data.blockers,
                  },
                  {
                    label: 'Additional Work',
                    value: selectedReport.data.additionalWork,
                  },
                  {
                    label: "Tomorrow's Plan",
                    value: selectedReport.data.tomorrowsPlan,
                  },
                  {
                    label: 'Remarks',
                    value: selectedReport.data.remarks,
                  },
                ].map((item) =>
                  item.value ? (
                    <div
                      key={item.label}
                      className="rounded-xl border border-[#20CFCB]/15 bg-[#F5FBFB] p-3"
                    >
                      <p className="text-xs font-bold text-[#123F46]">
                        {item.label}
                      </p>

                      <p className="mt-1 whitespace-pre-wrap break-words text-sm text-[#718589]">
                        {item.value}
                      </p>
                    </div>
                  ) : null
                )}

                {selectedReport.data.submittedAt && (
                  <p className="flex flex-wrap items-center gap-2 text-xs text-[#718589]">
                    <Clock className="h-3.5 w-3.5" />

                    Submitted:{' '}
                    {new Date(
                      selectedReport.data.submittedAt
                    ).toLocaleString()}
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end border-t border-[#20CFCB]/15 pt-3">
              <button
                type="button"
                onClick={() => setSelectedReport(null)}
                className="btn-aqua"
              >
                Close Report
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* =====================================================
          ADD USER MODAL
      ====================================================== */}
      <Modal
        open={addModal}
        onClose={() => setAddModal(false)}
        title="Create New User"
      >
        <form onSubmit={handleAddUser} className="space-y-3.5">

          <input
            type="text"
            required
            placeholder="Full Name"
            value={addForm.fullName}
            onChange={(e) =>
              setAddForm({
                ...addForm,
                fullName: e.target.value,
              })
            }
            className="input-aqua chat-message-input"
          />

          <input
            type="email"
            required
            placeholder="Email Address"
            value={addForm.email}
            onChange={(e) =>
              setAddForm({
                ...addForm,
                email: e.target.value,
              })
            }
            className="input-aqua chat-message-input"
          />

          <input
            type="text"
            required
            placeholder="Domain (e.g. Java, React, AI/ML)"
            value={addForm.domain}
            onChange={(e) =>
              setAddForm({
                ...addForm,
                domain: e.target.value,
              })
            }
            className="input-aqua chat-message-input"
          />

          <select
            value={addForm.role}
            onChange={(e) =>
              setAddForm({
                ...addForm,
                role: e.target.value,
              })
            }
            className="input-aqua chat-message-input"
          >
            <option value="USER">USER</option>
            <option value="ADMIN">ADMIN</option>
          </select>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddModal(false)}
              className="btn-ghost-aqua"
            >
              Cancel
            </button>

            <button type="submit" className="btn-aqua">
              Create Account
            </button>
          </div>
        </form>
      </Modal>

      {/* =====================================================
          EDIT USER MODAL
      ====================================================== */}
      <Modal
        open={editModal}
        onClose={() => setEditModal(false)}
        title="Edit Employee"
      >
        <form onSubmit={handleUpdateUser} className="space-y-3.5">

          <input
            type="text"
            required
            value={editForm.fullName}
            onChange={(e) =>
              setEditForm({
                ...editForm,
                fullName: e.target.value,
              })
            }
            className="input-aqua chat-message-input"
          />

          <input
            type="text"
            required
            value={editForm.domain}
            onChange={(e) =>
              setEditForm({
                ...editForm,
                domain: e.target.value,
              })
            }
            className="input-aqua chat-message-input"
          />

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditModal(false)}
              className="btn-ghost-aqua"
            >
              Cancel
            </button>

            <button type="submit" className="btn-aqua">
              Save Changes
            </button>
          </div>
        </form>
      </Modal>

      {/* =====================================================
          TEMPORARY PASSWORD MODAL
      ====================================================== */}
      <Modal
        open={!!tempPwdModal}
        onClose={() => {
          if (!sendingEmail) setTempPwdModal(null);
        }}
        title="Temporary Password"
      >
        {tempPwdModal && (
          <div className="space-y-4">
            <p className="break-words text-sm text-[#718589]">
              Temporary password for{' '}
              <span className="font-semibold text-[#183438]">
                {tempPwdModal.email}
              </span>:
            </p>

            <div className="flex min-w-0 items-center justify-between gap-2 rounded-xl border border-[#20CFCB]/30 bg-[#E8FAF9] p-3">
              <code className="min-w-0 break-all font-mono text-sm font-bold text-[#123F46]">
                {tempPwdModal.temporaryPassword}
              </code>

              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(
                      tempPwdModal.temporaryPassword
                    );

                    addToast('Copied!', 'info');
                  } catch {
                    addToast(
                      'Could not copy password',
                      'error'
                    );
                  }
                }}
                className="btn-ghost-aqua shrink-0 px-2.5 py-1 text-xs"
              >
                <Copy className="h-3.5 w-3.5" />
                Copy
              </button>
            </div>

            <button
              type="button"
              onClick={handleSendTempPasswordEmail}
              disabled={sendingEmail}
              className="btn-aqua w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Mail className="h-4 w-4" />

              {sendingEmail
                ? 'Sending Email...'
                : 'Send to Email'}
            </button>

            <p className="text-xs text-[#718589]">
              The same temporary password will be sent to the registered email address.
            </p>
          </div>
        )}
      </Modal>

      {/* =====================================================
          DELETE CONFIRMATION MODAL
      ====================================================== */}
      <Modal
        open={deleteConfirm}
        onClose={() => setDeleteConfirm(false)}
        title="Confirm User Deletion"
      >
        <p className="text-sm text-[#718589]">
          This will permanently delete the user account and their associated reports. Are you sure?
        </p>

        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            onClick={() => setDeleteConfirm(false)}
            className="btn-ghost-aqua"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDeleteUser}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Delete Permanently
          </button>
        </div>
      </Modal>
    </div>
  );
}
