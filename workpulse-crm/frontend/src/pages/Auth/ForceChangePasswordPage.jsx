import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export default function ForceChangePasswordPage() {
  const { user, refreshUser, logout } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      addToast('New password must be at least 8 characters', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('Passwords do not match', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/auth/change-password', { currentPassword, newPassword });
      await refreshUser();
      addToast('Password updated! Welcome to WorkPulse CRM.', 'success');
      navigate(user?.role === 'ADMIN' ? '/admin/dashboard' : '/dashboard');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not change password', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#F5FBFB] px-4 py-10">
      <div className="glass-card w-full max-w-md bg-white/85 p-8 shadow-aqua">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo variant="dark" className="mb-3" />
          <h1 className="text-xl font-bold text-[#183438]">Update Temporary Password</h1>
          <p className="mt-1 text-sm text-[#718589]">
            For your security, please replace your temporary password before continuing.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-[#183438]">
              Temporary Password
            </label>
            <input
              type="password"
              required
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              className="input-aqua chat-message-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-[#183438]">
              New Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="input-aqua chat-message-input"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase text-[#183438]">
              Confirm New Password
            </label>
            <input
              type="password"
              required
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="input-aqua chat-message-input"
            />
          </div>

          <button type="submit" disabled={submitting} className="btn-aqua w-full py-3">
            <KeyRound className="h-4 w-4" />
            <span>{submitting ? 'Updating...' : 'Save New Password'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              logout();
              navigate('/login');
            }}
            className="btn-ghost-aqua w-full"
          >
            Sign Out
          </button>
        </form>
      </div>
    </div>
  );
}
