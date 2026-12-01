
import React, { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Edit3,
  Lock,
  Send,
  ArrowUp,
  ArrowDown,
  Clock,
  Tag,
} from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import StatusBadge from '../../components/common/StatusBadge';
import Modal from '../../components/common/Modal';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

const EMPTY_TASK = {
  title: '',
  description: '',
  priority: 'MEDIUM',
  expectedCompletionTime: '',
  projectDomain: '',
  category: '',
};

export default function SodPage() {
  const { addToast } = useToast();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [taskForm, setTaskForm] = useState(EMPTY_TASK);
  const [editingTaskId, setEditingTaskId] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  const loadToday = async () => {
    try {
      const { data } = await api.get('/sod/today');
      setReport(data);
    } catch {
      addToast('Failed to load today’s SOD', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadToday();
  }, []);

  const openAddModal = () => {
    setEditingTaskId(null);
    setTaskForm(EMPTY_TASK);
    setModalOpen(true);
  };

  const openEditModal = (task) => {
    setEditingTaskId(task.id);
    setTaskForm({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      expectedCompletionTime: task.expectedCompletionTime || '',
      projectDomain: task.projectDomain || '',
      category: task.category || '',
    });
    setModalOpen(true);
  };

  const saveTask = async (e) => {
    e.preventDefault();
    setSaving(true);

    try {
      const res = editingTaskId
        ? await api.put(`/sod/tasks/${editingTaskId}`, taskForm)
        : await api.post('/sod/tasks', taskForm);

      setReport(res.data);
      setModalOpen(false);

      addToast(
        editingTaskId ? 'Task updated' : 'Task added to SOD',
        'success'
      );
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Could not save task',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteTask = async (taskId) => {
    try {
      const { data } = await api.delete(`/sod/tasks/${taskId}`);
      setReport(data);
      addToast('Task removed', 'info');
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Could not delete task',
        'error'
      );
    }
  };

  const moveTask = async (index, direction) => {
    const tasks = [...report.tasks];
    const targetIdx = index + direction;

    if (targetIdx < 0 || targetIdx >= tasks.length) return;

    [tasks[index], tasks[targetIdx]] = [
      tasks[targetIdx],
      tasks[index],
    ];

    try {
      const { data } = await api.put('/sod/tasks/reorder', {
        taskIds: tasks.map((t) => t.id),
      });

      setReport(data);
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Reorder failed',
        'error'
      );
    }
  };

  const submitSod = async () => {
    setSaving(true);

    try {
      const { data } = await api.post('/sod/submit');
      setReport(data);
      addToast(
        'Start of Day report submitted and locked!',
        'success'
      );
    } catch (err) {
      addToast(
        err.response?.data?.message || 'Submission failed',
        'error'
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-12 text-center text-sm text-[#718589]">
        Loading Start of Day...
      </div>
    );
  }

  return (
    <div className="space-y-6">

      {/* SOD HEADER */}
      <GlassCard className="p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-3">
              <h2 className="text-xl font-bold text-[#183438]">
                Start of Day Plan
              </h2>

              <StatusBadge status={report?.status} />
            </div>

            <p className="mt-1 text-xs text-[#718589]">
              Date:{' '}
              <span className="font-semibold text-[#183438]">
                {report?.reportDate}
              </span>

              {report?.submittedAt && (
                <>
                  {' '}· Submitted at{' '}
                  {new Date(report.submittedAt).toLocaleTimeString()}
                </>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!report?.locked ? (
              <>
                <button
                  onClick={openAddModal}
                  className="btn-ghost-aqua"
                >
                  <Plus className="h-4 w-4" />
                  Add Task
                </button>

                <button
                  onClick={submitSod}
                  disabled={saving || !report?.tasks?.length}
                  className="btn-aqua"
                >
                  <Send className="h-4 w-4" />
                  Submit &amp; Lock SOD
                </button>
              </>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-xl border border-[#20CFCB]/40 bg-[#E8FAF9] px-4 py-2 text-xs font-semibold text-[#123F46]">
                <Lock className="h-4 w-4 text-[#20CFCB]" />
                Submitted &amp; Locked
              </div>
            )}
          </div>
        </div>
      </GlassCard>

      {/* COMPACT TASK CARDS */}
      <GlassCard className="p-5">
        {!report?.tasks?.length ? (
          <div className="rounded-2xl border border-dashed border-[#20CFCB]/35 py-12 text-center">
            <p className="text-sm font-medium text-[#183438]">
              No tasks planned for today yet
            </p>

            <p className="mt-1 text-xs text-[#718589]">
              Add your daily tasks with priorities and expected completion times, then submit your SOD.
            </p>

            {!report?.locked && (
              <button
                onClick={openAddModal}
                className="btn-aqua mt-4"
              >
                <Plus className="h-4 w-4" />
                Add First Task
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">

            {report.tasks.map((task, idx) => (
              <div
                key={task.id}
                className="flex min-w-0 flex-col justify-between rounded-xl border border-[#20CFCB]/20 bg-white/90 p-3 transition-all hover:border-[#20CFCB]/50 hover:shadow-md"
              >
                <div className="min-w-0 space-y-2">

                  {/* TASK TITLE AND PRIORITY */}
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold text-[#20AFAE]">
                      #{idx + 1}
                    </span>

                    <h3 className="min-w-0 flex-1 break-words text-sm font-bold text-[#183438]">
                      {task.title}
                    </h3>

                    <StatusBadge status={task.priority} />
                  </div>

                  {/* DESCRIPTION */}
                  {task.description && (
                    <p className="line-clamp-2 break-words text-xs leading-5 text-[#718589]">
                      {task.description}
                    </p>
                  )}

                  {/* TASK INFORMATION */}
                  <div className="flex flex-wrap gap-x-3 gap-y-2 border-t border-[#20CFCB]/10 pt-2 text-[10px] text-[#718589]">

                    {task.expectedCompletionTime && (
                      <span className="inline-flex items-center gap-1">
                        <Clock className="h-3 w-3 shrink-0 text-[#20CFCB]" />
                        {task.expectedCompletionTime}
                      </span>
                    )}

                    {task.projectDomain && (
                      <span className="inline-flex items-center gap-1 break-words">
                        <Tag className="h-3 w-3 shrink-0 text-[#20CFCB]" />
                        {task.projectDomain}
                      </span>
                    )}

                    {task.category && (
                      <span className="break-words">
                        Category: {task.category}
                      </span>
                    )}
                  </div>
                </div>

                {/* TASK ACTION BUTTONS */}
                {!report.locked && (
                  <div className="mt-3 flex items-center justify-end gap-1 border-t border-[#20CFCB]/10 pt-2">

                    <button
                      type="button"
                      onClick={() => moveTask(idx, -1)}
                      disabled={idx === 0}
                      className="rounded-lg p-2 text-[#718589] hover:bg-[#E8FAF9] disabled:opacity-30"
                      title="Move up"
                    >
                      <ArrowUp className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => moveTask(idx, 1)}
                      disabled={idx === report.tasks.length - 1}
                      className="rounded-lg p-2 text-[#718589] hover:bg-[#E8FAF9] disabled:opacity-30"
                      title="Move down"
                    >
                      <ArrowDown className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => openEditModal(task)}
                      className="rounded-lg p-2 text-[#123F46] hover:bg-[#E8FAF9]"
                      title="Edit task"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => deleteTask(task.id)}
                      className="rounded-lg p-2 text-rose-600 hover:bg-rose-50"
                      title="Delete task"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>

                  </div>
                )}
              </div>
            ))}

          </div>
        )}
      </GlassCard>

      {/* ADD / EDIT TASK MODAL */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTaskId ? 'Edit SOD Task' : 'Add SOD Task'}
      >
        <form onSubmit={saveTask} className="space-y-3.5">

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183438]">
              Task Title *
            </label>

            <input
              type="text"
              required
              value={taskForm.title}
              onChange={(e) =>
                setTaskForm({
                  ...taskForm,
                  title: e.target.value,
                })
              }
              placeholder="e.g., Implement REST API validation"
              className="input-aqua chat-message-input"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-[#183438]">
              Description
            </label>

            <textarea
              rows={3}
              value={taskForm.description}
              onChange={(e) =>
                setTaskForm({
                  ...taskForm,
                  description: e.target.value,
                })
              }
              placeholder="Detailed scope or acceptance criteria..."
              className="input-aqua chat-message-input"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">
                Priority
              </label>

              <select
                value={taskForm.priority}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    priority: e.target.value,
                  })
                }
                className="input-aqua chat-message-input"
              >
                <option value="HIGH">High</option>
                <option value="MEDIUM">Medium</option>
                <option value="LOW">Low</option>
              </select>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">
                Expected Completion Time
              </label>

              <input
                type="text"
                value={taskForm.expectedCompletionTime}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    expectedCompletionTime: e.target.value,
                  })
                }
                placeholder="e.g., 2 hours / 4:00 PM"
                className="input-aqua chat-message-input"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">
                Project / Domain
              </label>

              <input
                type="text"
                value={taskForm.projectDomain}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    projectDomain: e.target.value,
                  })
                }
                placeholder="e.g., WorkPulse CRM"
                className="input-aqua chat-message-input"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">
                Category
              </label>

              <input
                type="text"
                value={taskForm.category}
                onChange={(e) =>
                  setTaskForm({
                    ...taskForm,
                    category: e.target.value,
                  })
                }
                placeholder="e.g., Backend / UI / Testing"
                className="input-aqua chat-message-input"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="btn-ghost-aqua"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="btn-aqua"
            >
              {saving
                ? 'Saving...'
                : editingTaskId
                  ? 'Update Task'
                  : 'Add Task'}
            </button>
          </div>

        </form>
      </Modal>
    </div>
  );
}
