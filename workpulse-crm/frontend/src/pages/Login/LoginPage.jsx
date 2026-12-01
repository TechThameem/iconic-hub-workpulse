import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, Lock, Mail, ArrowRight } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import InteractiveBackground from '../../components/common/InteractiveBackground';
import Modal from '../../components/common/Modal';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export default function LoginPage() {
  const { login } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [forgotOpen, setForgotOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [forgotLoading, setForgotLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const user = await login(email, password);
      addToast(`Welcome back, ${user.fullName}!`, 'success');
      if (user.mustChangePassword) {
        navigate('/change-password');
      } else if (user.role === 'ADMIN') {
        navigate('/admin/dashboard');
      } else {
        navigate('/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid email or password');
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setForgotLoading(true);
    try {
      const { data } = await api.post('/auth/forgot-password', { email: forgotEmail });
      addToast(data.message, 'success');
      setForgotOpen(false);
      setForgotEmail('');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not process request', 'error');
    } finally {
      setForgotLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-gradient-to-br from-[#123F46] via-[#17666B] to-[#20CFCB] px-4 py-10">
      <InteractiveBackground />

      <div className="relative z-10 w-full max-w-md rounded-3xl
  border border-white/40
  bg-white/35
  p-8
  shadow-[0_8px_40px_rgba(32,207,203,0.20)]
  backdrop-blur-2xl">
        <div className="mb-6 flex flex-col items-center text-center">
          <BrandLogo variant="dark" className="mb-3" />
          <h1 className="text-2xl font-bold text-gray">
            ICONIC HUB WorkPulse
          </h1>

        </div>
        <p className="mt-1 text-sm text-gray">
          Sign in to your enterprise employee &amp; intern workspace
        </p>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-medium text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-[#183438]">
              Email Address
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#718589]" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@iconichub.com"
                className="input-aqua pl-10 chat-message-input"
              />
            </div>
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">

              <label className="block text-xs font-semibold uppercase tracking-wide text-[#183438]">
                Password
              </label>
              <button
                type="button"
                onClick={() => setForgotOpen(true)}
                className="text-xs font-medium text-white hover:text-[#123F46]"
              >
                Forgot password?
              </button>
            </div>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-3 h-4 w-4 text-[#718589]" />
              <input
                type={showPassword ? 'text' : 'password'}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="input-aqua pl-10 pr-10 chat-message-input"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-[#718589] hover:text-[#123F46]"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-aqua w-full py-3">
            <span>{submitting ? 'Signing in...' : 'Sign In to WorkPulse'}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <div className="mt-6 border-t border-[#20CFCB]/20 pt-5 text-center text-sm text-white">
          New to ICONIC HUB?{' '}
          <Link to="/register-request" className="font-semibold text-[#123F46] hover:text-[#20CFCB]">
            Request Account Access
          </Link>
        </div>
      </div>

      <Modal open={forgotOpen} onClose={() => setForgotOpen(false)} title="Password Reset Assistance">
        <form onSubmit={handleForgotSubmit} className="space-y-4">
          <p className="text-sm text-[#718589]">
            Enter your registered email address. The ICONIC HUB Administrator will be notified to issue a temporary password.
          </p>
          <input
            type="email"
            required
            value={forgotEmail}
            onChange={(e) => setForgotEmail(e.target.value)}
            placeholder="your.email@example.com"
            className="input-aqua chat-message-input"
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setForgotOpen(false)} className="btn-ghost-aqua">
              Cancel
            </button>
            <button type="submit" disabled={forgotLoading} className="btn-aqua">
              {forgotLoading ? 'Sending...' : 'Notify Admin'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
