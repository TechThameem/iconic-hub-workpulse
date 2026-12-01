
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2, Send, ArrowLeft } from 'lucide-react';
import BrandLogo from '../../components/common/BrandLogo';
import InteractiveBackground from '../../components/common/InteractiveBackground';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const DOMAINS = [
  'Java',
  'React',
  'Full Stack Development',
  'Ui/Ux Development',
  'Frontend Development',
  'Backend Development',
  'AI/ML',
  'Testing',
  'Others',
];

export default function RegisterRequestPage() {
  const { addToast } = useToast();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [domain, setDomain] = useState('Java');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await api.post('/registration-requests', {
        fullName,
        email,
        domain,
      });

      setSubmitted(true);
      addToast('Registration request submitted!', 'success');
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Unable to submit request',
        'error'
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative isolate flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">

      {/* Same animated background as Login Page */}
      <InteractiveBackground />

      {/* Registration Card */}
      <div className="relative z-10 w-full max-w-md rounded-3xl border border-white/25 bg-white/[0.92] p-8 shadow-[0_8px_50px_rgba(0,0,0,0.25)] backdrop-blur-2xl">

        {/* Header */}
        <div className="mb-7 flex flex-col items-center text-center">
          <BrandLogo variant="dark" className="mb-3" />

          <h1 className="text-2xl font-bold text-[#183438]">
            Request WorkPulse Access
          </h1>

          <p className="mt-2 text-sm text-[#718589]">
            Submit your details for ICONIC HUB Administrator approval
          </p>
        </div>

        {submitted ? (
          <div className="space-y-5 text-center">

            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[#E8FAF9] text-[#20CFCB]">
              <CheckCircle2 className="h-9 w-9" />
            </div>

            <h2 className="text-lg font-semibold text-[#183438]">
              Request Submitted
            </h2>

            <p className="text-sm leading-6 text-[#718589]">
              Your registration request is{' '}
              <span className="font-semibold text-[#123F46]">
                PENDING
              </span>.
              Once approved by Admin, you will receive a temporary password
              to sign in.
            </p>

            <Link
              to="/login"
              className="btn-aqua inline-flex w-full justify-center"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Full Name */}
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#183438]">
                Full Name
              </label>

              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name"
                className="input-aqua chat-message-input"
              />
            </div>

            {/* Email */}
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#183438]">
                Email Address
              </label>

              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-aqua chat-message-input"
              />
            </div>

            {/* Domain */}
            <div>
              <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-[#183438]">
                Domain / Technical Specialization
              </label>

              <select
                value={domain}
                onChange={(e) => setDomain(e.target.value)}
                className="input-aqua chat-message-input"
              >
                {DOMAINS.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="btn-aqua w-full py-3"
            >
              <Send className="h-4 w-4" />
              <span>
                {submitting
                  ? 'Submitting...'
                  : 'Submit Registration Request'}
              </span>
            </button>

            {/* Login Link */}
            <div className="pt-2 text-center text-sm text-[#718589]">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-[#123F46] hover:text-[#20CFCB]"
              >
                Sign In
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
