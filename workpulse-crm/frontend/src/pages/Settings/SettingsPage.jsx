import React, { useEffect, useState } from 'react';
import { KeyRound, Clock, Megaphone, Save } from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

export default function SettingsPage() {
  const { user } = useAuth();
  const { addToast } = useToast();
  const isAdmin = user?.role === 'ADMIN';

  const [pwdForm, setPwdForm] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [pwdSaving, setPwdSaving] = useState(false);

  const [settingsForm, setSettingsForm] = useState({
    sodDeadlineTime: '10:30',
    eodDeadlineTime: '18:30',
    timezone: 'Asia/Kolkata',
    workingDays: 'MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY',
    gracePeriodMinutes: 0,
  });
  const [settingsSaving, setSettingsSaving] = useState(false);

  const [announcement, setAnnouncement] = useState({ title: '', message: '' });
  const [sendingAnn, setSendingAnn] = useState(false);

  useEffect(() => {
    api.get('/settings').then(({ data }) => {
      setSettingsForm({
        sodDeadlineTime: (data.sodDeadlineTime || '10:30:00').slice(0, 5),
        eodDeadlineTime: (data.eodDeadlineTime || '18:30:00').slice(0, 5),
        timezone: data.timezone || 'Asia/Kolkata',
        workingDays: data.workingDays || 'MONDAY,TUESDAY,WEDNESDAY,THURSDAY,FRIDAY',
        gracePeriodMinutes: data.gracePeriodMinutes ?? 0,
      });
    });
  }, []);

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      addToast('Passwords do not match', 'error');
      return;
    }
    setPwdSaving(true);
    try {
      await api.post('/auth/change-password', {
        currentPassword: pwdForm.currentPassword,
        newPassword: pwdForm.newPassword,
      });
      setPwdForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
      addToast('Password changed successfully', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Password update failed', 'error');
    } finally {
      setPwdSaving(false);
    }
  };

  const toggleDay = (day) => {
    const current = settingsForm.workingDays.split(',').filter(Boolean);
    const updated = current.includes(day)
      ? current.filter((d) => d !== day)
      : [...current, day];
    setSettingsForm({ ...settingsForm, workingDays: updated.join(',') });
  };

  const handleSettingsSave = async (e) => {
    e.preventDefault();
    setSettingsSaving(true);
    try {
      await api.put('/settings', {
        ...settingsForm,
        sodDeadlineTime: `${settingsForm.sodDeadlineTime}:00`,
        eodDeadlineTime: `${settingsForm.eodDeadlineTime}:00`,
        gracePeriodMinutes: Number(settingsForm.gracePeriodMinutes),
      });
      addToast('Deadline & timezone settings updated!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to update settings', 'error');
    } finally {
      setSettingsSaving(false);
    }
  };

  const handleAnnouncement = async (e) => {
    e.preventDefault();
    setSendingAnn(true);
    try {
      await api.post('/admin/announcements', announcement);
      setAnnouncement({ title: '', message: '' });
      addToast('Announcement sent to all active users!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to send announcement', 'error');
    } finally {
      setSendingAnn(false);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
      {/* Password Change */}
      <GlassCard className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <KeyRound className="h-5 w-5 text-[#20CFCB]" />
          <h2 className="text-lg font-bold text-[#183438]">Change Password</h2>
        </div>
        <form onSubmit={handlePasswordChange} className="space-y-3.5">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183438]">Current Password</label>
            <input
              type="password"
              required
              value={pwdForm.currentPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, currentPassword: e.target.value })}
              className="input-aqua chat-message-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183438]">New Password</label>
            <input
              type="password"
              required
              minLength={8}
              value={pwdForm.newPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, newPassword: e.target.value })}
              className="input-aqua chat-message-input"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183438]">Confirm New Password</label>
            <input
              type="password"
              required
              value={pwdForm.confirmPassword}
              onChange={(e) => setPwdForm({ ...pwdForm, confirmPassword: e.target.value })}
              className="input-aqua chat-message-input"
            />
          </div>
          <button type="submit" disabled={pwdSaving} className="btn-aqua">
            {pwdSaving ? 'Updating...' : 'Update Password'}
          </button>
        </form>
      </GlassCard>

      {/* Deadline Settings */}
      <GlassCard className="p-6">
        <div className="mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-[#20CFCB]" />
          <h2 className="text-lg font-bold text-[#183438]">
            {isAdmin ? 'Manage SOD / EOD Deadlines' : 'Company Deadline Policy'}
          </h2>
        </div>
        <form onSubmit={handleSettingsSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">SOD Deadline</label>
              <input
                type="time"
                disabled={!isAdmin}
                value={settingsForm.sodDeadlineTime}
                onChange={(e) => setSettingsForm({ ...settingsForm, sodDeadlineTime: e.target.value })}
                className="input-aqua chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">EOD Deadline</label>
              <input
                type="time"
                disabled={!isAdmin}
                value={settingsForm.eodDeadlineTime}
                onChange={(e) => setSettingsForm({ ...settingsForm, eodDeadlineTime: e.target.value })}
                className="input-aqua chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">Timezone</label>
              <input
                type="text"
                disabled={!isAdmin}
                value={settingsForm.timezone}
                onChange={(e) => setSettingsForm({ ...settingsForm, timezone: e.target.value })}
                className="input-aqua chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">Grace Period (mins)</label>
              <input
                type="number"
                min={0}
                max={240}
                disabled={!isAdmin}
                value={settingsForm.gracePeriodMinutes}
                onChange={(e) =>
                  setSettingsForm({ ...settingsForm, gracePeriodMinutes: e.target.value })
                }
                className="input-aqua chat-message-input"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block text-xs font-semibold text-[#183438]">Working Days</label>
            <div className="flex flex-wrap gap-2">
              {DAYS.map((day) => {
                const active = settingsForm.workingDays.split(',').includes(day);
                return (
                  <button
                    key={day}
                    type="button"
                    disabled={!isAdmin}
                    onClick={() => toggleDay(day)}
                    className={`rounded-xl px-3 py-1.5 text-xs font-semibold transition-colors ${active
                        ? 'bg-[#20CFCB] text-[#123F46]'
                        : 'border border-[#20CFCB]/25 bg-white text-[#718589]'
                      }`}
                  >
                    {day.slice(0, 3)}
                  </button>
                );
              })}
            </div>
          </div>

          {isAdmin && (
            <button type="submit" disabled={settingsSaving} className="btn-aqua">
              <Save className="h-4 w-4" />
              <span>{settingsSaving ? 'Saving...' : 'Save Deadline Settings'}</span>
            </button>
          )}
        </form>
      </GlassCard>

      {/* Admin Broadcast */}
      {isAdmin && (
        <GlassCard className="p-6 lg:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <Megaphone className="h-5 w-5 text-[#20CFCB]" />
            <h2 className="text-lg font-bold text-[#183438]">Broadcast Company Announcement</h2>
          </div>
          <form onSubmit={handleAnnouncement} className="space-y-3">
            <input
              type="text"
              required
              value={announcement.title}
              onChange={(e) => setAnnouncement({ ...announcement, title: e.target.value })}
              placeholder="Announcement Title"
              className="input-aqua chat-message-input"
            />
            <textarea
              rows={3}
              required
              value={announcement.message}
              onChange={(e) => setAnnouncement({ ...announcement, message: e.target.value })}
              placeholder="Write announcement message for all active ICONIC HUB members..."
              className="input-aqua chat-message-input"
            />
            <button type="submit" disabled={sendingAnn} className="btn-dark-teal">
              {sendingAnn ? 'Sending...' : 'Send Announcement'}
            </button>
          </form>
        </GlassCard>
      )}
    </div>
  );
}
