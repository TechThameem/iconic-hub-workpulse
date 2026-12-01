import React, { useEffect, useState } from 'react';
import { Flame, CheckCircle2, AlertTriangle, Send } from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import StatusBadge from '../../components/common/StatusBadge';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export default function EodPage() {
  const { addToast } = useToast();
  const [eod, setEod] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const [taskUpdates, setTaskUpdates] = useState([]);
  const [workCompleted, setWorkCompleted] = useState('');
  const [challengesFaced, setChallengesFaced] = useState('');
  const [blockers, setBlockers] = useState('');
  const [additionalWork, setAdditionalWork] = useState('');
  const [tomorrowsPlan, setTomorrowsPlan] = useState('');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    api
      .get('/eod/today')
      .then(({ data }) => {
        setEod(data);
        setTaskUpdates(
          (data.taskUpdates || []).map((t) => ({
            sodTaskId: t.sodTaskId,
            taskTitle: t.taskTitle,
            taskPriority: t.taskPriority,
            status: t.status || 'NOT_COMPLETED',
            notes: t.notes || '',
          }))
        );
        setWorkCompleted(data.workCompleted || '');
        setChallengesFaced(data.challengesFaced || '');
        setBlockers(data.blockers || '');
        setAdditionalWork(data.additionalWork || '');
        setTomorrowsPlan(data.tomorrowsPlan || '');
        setRemarks(data.remarks || '');
      })
      .catch(() => addToast('Failed to load today’s EOD', 'error'))
      .finally(() => setLoading(false));
  }, []);

  const isSubmitted = eod?.status === 'ON_TIME' || eod?.status === 'LATE';

  const completedCount = taskUpdates.filter((t) => t.status === 'COMPLETED').length;
  const livePercentage =
    taskUpdates.length === 0 ? 100 : Math.round((completedCount * 100) / taskUpdates.length);

  const updateTaskStatus = (sodTaskId, field, value) => {
    setTaskUpdates((prev) =>
      prev.map((t) => (t.sodTaskId === sodTaskId ? { ...t, [field]: value } : t))
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        taskUpdates: taskUpdates.map((t) => ({
          sodTaskId: t.sodTaskId,
          status: t.status,
          notes: t.notes,
        })),
        workCompleted,
        challengesFaced,
        blockers,
        additionalWork,
        tomorrowsPlan,
        remarks,
      };
      const { data } = await api.post('/eod/submit', payload);
      setEod(data);
      addToast(data.feedbackMessage || 'EOD submitted!', data.status === 'ON_TIME' ? 'success' : 'error');
    } catch (err) {
      addToast(err.response?.data?.message || 'EOD submission failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-[#718589]">Loading End of Day...</div>;
  }

  return (
    <div className="space-y-6">
      {/* Feedback Banner */}
      {eod?.feedbackMessage && (
        <GlassCard
          className={`p-5 ${eod.status === 'ON_TIME'
              ? 'border-emerald-300 bg-emerald-50/85 text-emerald-900'
              : 'border-rose-300 bg-rose-50/85 text-rose-900'
            }`}
        >
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              {eod.status === 'ON_TIME' ? (
                <CheckCircle2 className="h-6 w-6 shrink-0 text-emerald-600" />
              ) : (
                <AlertTriangle className="h-6 w-6 shrink-0 text-rose-600" />
              )}
              <div>
                <p className="font-semibold">{eod.feedbackMessage}</p>
                {eod.submittedAt && (
                  <p className="text-xs opacity-80">
                    Submitted at {new Date(eod.submittedAt).toLocaleString()}
                  </p>
                )}
              </div>
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl bg-white/80 px-3.5 py-2 text-sm font-bold text-[#123F46]">
              <Flame className="h-5 w-5 text-amber-500" />
              <span>{eod.currentStreak} Day Streak</span>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Header */}
      <GlassCard className="p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-[#183438]">End of Day Checklist</h2>
              <StatusBadge status={eod?.status} />
            </div>
            <p className="mt-1 text-xs text-[#718589]">
              Date: <span className="font-semibold text-[#183438]">{eod?.reportDate}</span> ·
              Completion: <span className="font-semibold text-[#123F46]">{isSubmitted ? eod.completionPercentage : livePercentage}%</span>
            </p>
          </div>

          <div className="w-full sm:w-48">
            <div className="mb-1 flex justify-between text-xs font-medium text-[#718589]">
              <span>Task Completion</span>
              <span>{isSubmitted ? eod.completionPercentage : livePercentage}%</span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#E8FAF9]">
              <div
                className="h-full rounded-full bg-[#20CFCB] transition-all duration-300"
                style={{ width: `${isSubmitted ? eod.completionPercentage : livePercentage}%` }}
              />
            </div>
          </div>
        </div>
      </GlassCard>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* SOD Task Checklist */}
        <GlassCard className="p-6">
          <h3 className="mb-4 text-base font-semibold text-[#183438]">
            Today&apos;s Planned SOD Tasks ({taskUpdates.length})
          </h3>
          {taskUpdates.length === 0 ? (
            <p className="text-sm text-[#718589]">
              No SOD tasks were found for today. You can still submit your daily work summary below.
            </p>
          ) : (
            <div className="space-y-3">
              {taskUpdates.map((task) => (
                <div
                  key={task.sodTaskId}
                  className="rounded-2xl border border-[#20CFCB]/20 bg-white/80 p-4"
                >
                  <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-[#183438]">{task.taskTitle}</span>
                      <StatusBadge status={task.taskPriority} />
                    </div>
                    <select
                      disabled={isSubmitted}
                      value={task.status}
                      onChange={(e) => updateTaskStatus(task.sodTaskId, 'status', e.target.value)}
                      className="input-aqua sm:w-48"
                    >
                      <option value="COMPLETED">Completed</option>
                      <option value="IN_PROGRESS">In Progress</option>
                      <option value="NOT_COMPLETED">Not Completed</option>
                    </select>
                  </div>
                  <input
                    type="text"
                    disabled={isSubmitted}
                    value={task.notes}
                    onChange={(e) => updateTaskStatus(task.sodTaskId, 'notes', e.target.value)}
                    placeholder="Optional progress note..."
                    className="input-aqua mt-2.5 text-xs chat-message-input"
                  />
                </div>
              ))}
            </div>
          )}
        </GlassCard>

        {/* Detailed EOD Summary */}
        <GlassCard className="p-6">
          <h3 className="mb-4 text-base font-semibold text-[#183438]">Daily Work Summary</h3>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">Work Completed</label>
              <textarea
                rows={3}
                disabled={isSubmitted}
                value={workCompleted}
                onChange={(e) => setWorkCompleted(e.target.value)}
                placeholder="Summarize what you accomplished today..."
                className="input-aqua chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">Additional Work Performed</label>
              <textarea
                rows={3}
                disabled={isSubmitted}
                value={additionalWork}
                onChange={(e) => setAdditionalWork(e.target.value)}
                placeholder="Any ad-hoc tasks outside SOD..."
                className="input-aqua chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">Challenges Faced</label>
              <textarea
                rows={2}
                disabled={isSubmitted}
                value={challengesFaced}
                onChange={(e) => setChallengesFaced(e.target.value)}
                className="input-aqua  chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">Blockers</label>
              <textarea
                rows={2}
                disabled={isSubmitted}
                value={blockers}
                onChange={(e) => setBlockers(e.target.value)}
                className="input-aqua  chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">Tomorrow&apos;s Plan</label>
              <textarea
                rows={2}
                disabled={isSubmitted}
                value={tomorrowsPlan}
                onChange={(e) => setTomorrowsPlan(e.target.value)}
                className="input-aqua  chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">Remarks</label>
              <textarea
                rows={2}
                disabled={isSubmitted}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="input-aqua  chat-message-input"
              />
            </div>
          </div>

          {!isSubmitted && (
            <div className="mt-6 flex justify-end">
              <button type="submit" disabled={submitting} className="btn-aqua px-6 py-3">
                <Send className="h-4 w-4" />
                <span>{submitting ? 'Submitting EOD...' : 'Submit End of Day Report'}</span>
              </button>
            </div>
          )}
        </GlassCard>
      </form>
    </div>
  );
}
