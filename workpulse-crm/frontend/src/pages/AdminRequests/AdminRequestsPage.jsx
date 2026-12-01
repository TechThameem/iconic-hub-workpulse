
import React, { useEffect, useState } from 'react';
import { Check, X, Copy, Mail } from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export default function AdminRequestsPage() {
  const { addToast } = useToast();
  const [requests, setRequests] = useState([]);
  const [statusFilter, setStatusFilter] = useState('PENDING');
  const [loading, setLoading] = useState(true);

  const [approvedInfo, setApprovedInfo] = useState(null);
  const [sendingEmail, setSendingEmail] = useState(false);

  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  // Stores IDs hidden from this page only.
  // This does NOT delete anything from the database.
  const [hiddenRequestIds, setHiddenRequestIds] = useState(
    () => new Set()
  );

  const loadRequests = async () => {
    setLoading(true);
    try {
      const q = statusFilter
        ? `?status=${statusFilter}&size=50`
        : '?size=50';

      const { data } = await api.get(`/registration-requests${q}`);
      setRequests(data.content || []);
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Could not load requests',
        'error'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRequests();
  }, [statusFilter]);

  // HIDE APPROVED / REJECTED REQUEST FROM THIS PAGE ONLY
  const handleHideRequest = (id) => {
    setHiddenRequestIds((prev) => {
      const updated = new Set(prev);
      updated.add(id);
      return updated;
    });

    addToast('Request hidden from this page', 'info');
  };

  // APPROVE REGISTRATION REQUEST
  const handleApprove = async (id) => {
    try {
      const { data } = await api.post(
        `/registration-requests/${id}/approve`
      );

      // Backend returns createdUserId, not userId.
      setApprovedInfo({
        ...data,
        userId: data.createdUserId,
      });

      addToast('Request approved & account created!', 'success');
      loadRequests();
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Approval failed',
        'error'
      );
    }
  };

  // SEND THE SAME GENERATED TEMPORARY PASSWORD
  const handleSendTempPasswordEmail = async () => {
    if (!approvedInfo?.userId || !approvedInfo?.temporaryPassword) {
      addToast(
        'User ID or temporary password is missing.',
        'error'
      );
      return;
    }

    setSendingEmail(true);

    try {
      await api.post(
        `/admin/users/${approvedInfo.userId}/temporary-password/send-email`,
        {
          temporaryPassword: approvedInfo.temporaryPassword,
        }
      );

      addToast(
        `Temporary password sent to ${approvedInfo.request.email}`,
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

  // REJECT REGISTRATION REQUEST
  const handleReject = async (e) => {
    e.preventDefault();

    try {
      await api.post(
        `/registration-requests/${rejectTarget.id}/reject`,
        { reason: rejectReason }
      );

      setRejectTarget(null);
      setRejectReason('');

      addToast('Request rejected', 'info');
      loadRequests();
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Rejection failed',
        'error'
      );
    }
  };

  // Hide only IDs selected by the admin in this page.
  const visibleRequests = requests.filter(
    (r) => !hiddenRequestIds.has(r.id)
  );

  return (
    <div className="space-y-6">
      <GlassCard className="flex flex-wrap items-center justify-between gap-3 p-4">
        <div className="flex flex-wrap gap-2">
          {['PENDING', 'APPROVED', 'REJECTED', ''].map((st) => (
            <button
              key={st || 'ALL'}
              onClick={() => setStatusFilter(st)}
              className={
                statusFilter === st
                  ? 'btn-aqua'
                  : 'btn-ghost-aqua'
              }
            >
              {st || 'All Requests'}
            </button>
          ))}
        </div>
      </GlassCard>

      <GlassCard className="overflow-hidden">
        {loading ? (
          <div className="py-12 text-center text-sm text-[#718589]">
            Loading requests...
          </div>
        ) : visibleRequests.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#718589]">
            No registration requests found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#20CFCB]/20 bg-[#E8FAF9]/60 text-xs uppercase text-[#123F46]">
                <tr>
                  <th className="px-5 py-3.5">Candidate</th>
                  <th className="px-5 py-3.5">Email</th>
                  <th className="px-5 py-3.5">Domain</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Requested</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-[#20CFCB]/15">
                {visibleRequests.map((r) => (
                  <tr
                    key={r.id}
                    className="hover:bg-[#E8FAF9]/30"
                  >
                    <td className="px-5 py-3.5 font-semibold text-[#183438]">
                      {r.fullName}
                    </td>

                    <td className="px-5 py-3.5 text-[#718589]">
                      {r.email}
                    </td>

                    <td className="px-5 py-3.5 text-[#183438]">
                      {r.domain}
                    </td>

                    <td className="px-5 py-3.5">
                      <StatusBadge status={r.status} />
                    </td>

                    <td className="px-5 py-3.5 text-xs text-[#718589]">
                      {new Date(r.createdAt).toLocaleDateString()}
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      {r.status === 'PENDING' && (
                        <div className="inline-flex gap-2">
                          <button
                            onClick={() => handleApprove(r.id)}
                            className="inline-flex items-center gap-1 rounded-xl bg-[#20CFCB] px-3 py-1.5 text-xs font-semibold text-[#123F46] hover:bg-[#1abbb7]"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Approve
                          </button>

                          <button
                            onClick={() => setRejectTarget(r)}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                          >
                            <X className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </div>
                      )}

                      {/* CLEAR BUTTON - NON-PENDING ONLY */}
                      {r.status !== 'PENDING' && (
                        <button
                          type="button"
                          onClick={() => handleHideRequest(r.id)}
                          title="Hide from this page"
                          aria-label={`Hide ${r.fullName} from this page`}
                          className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#718589] transition-colors hover:bg-rose-100 hover:text-rose-600"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </GlassCard>

      {/* APPROVED TEMPORARY PASSWORD MODAL */}
      <Modal
        open={!!approvedInfo}
        onClose={() => {
          if (!sendingEmail) setApprovedInfo(null);
        }}
        title="Account Created & Temporary Password"
      >
        {approvedInfo && (
          <div className="space-y-4">
            <p className="text-sm text-[#718589]">
              Share these credentials with{' '}
              <span className="font-semibold text-[#183438]">
                {approvedInfo.request?.fullName}
              </span>.
              They will be required to change their password on first login.
            </p>

            <div className="rounded-xl border border-[#20CFCB]/30 bg-[#E8FAF9] p-4 text-sm">
              <p>
                <span className="font-semibold">Email:</span>{' '}
                {approvedInfo.request?.email}
              </p>

              <div className="mt-2 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="font-semibold">
                    Temporary Password:
                  </span>{' '}
                  <code className="break-all rounded bg-white px-2 py-0.5 font-mono font-bold text-[#123F46]">
                    {approvedInfo.temporaryPassword}
                  </code>
                </div>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await navigator.clipboard.writeText(
                        approvedInfo.temporaryPassword
                      );
                      addToast('Copied to clipboard', 'info');
                    } catch {
                      addToast('Could not copy password', 'error');
                    }
                  }}
                  className="btn-ghost-aqua shrink-0 px-2.5 py-1 text-xs"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy
                </button>
              </div>
            </div>

            {/* SEND TO EMAIL BUTTON */}
            <button
              type="button"
              onClick={handleSendTempPasswordEmail}
              disabled={
                sendingEmail ||
                !approvedInfo.userId ||
                !approvedInfo.temporaryPassword
              }
              className="btn-aqua w-full justify-center disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Mail className="h-4 w-4" />
              {sendingEmail ? 'Sending Email...' : 'Send to Email'}
            </button>

            <p className="text-xs text-[#718589]">
              The same temporary password generated during approval
              will be sent to the candidate's registered email address.
            </p>

            <div className="flex justify-end">
              <button
                type="button"
                disabled={sendingEmail}
                onClick={() => setApprovedInfo(null)}
                className="btn-aqua disabled:opacity-60"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* REJECT MODAL */}
      <Modal
        open={!!rejectTarget}
        onClose={() => setRejectTarget(null)}
        title="Reject Registration Request"
      >
        <form onSubmit={handleReject} className="space-y-4">
          <textarea
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Optional rejection reason..."
            className="input-aqua"
          />

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectTarget(null)}
              className="btn-ghost-aqua"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
            >
              Confirm Reject
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
