import React, { useEffect, useState } from 'react';
import { Upload, Download, Trash2, FileText, Save } from 'lucide-react';
import GlassCard from '../../components/common/GlassCard';
import { useToast } from '../../context/ToastContext';
import api from '../../services/api';

export default function CandidateProfilePage() {
  const { addToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);

  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    dateOfBirth: '',
    linkedinUrl: '',
    technicalDomain: '',
  });
  const [resume, setResume] = useState(null);

  const loadProfile = async () => {
    try {
      const { data } = await api.get('/candidates/me');
      setForm({
        fullName: data.fullName || '',
        phone: data.phone || '',
        email: data.email || '',
        dateOfBirth: data.dateOfBirth || '',
        linkedinUrl: data.linkedinUrl || '',
        technicalDomain: data.technicalDomain || '',
      });
      setResume(data.resume || null);
    } catch {
      addToast('Failed to load candidate profile', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const { data } = await api.put('/candidates/me', {
        ...form,
        dateOfBirth: form.dateOfBirth || null,
      });
      setResume(data.resume || null);
      addToast('Candidate profile updated!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to save profile', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleResumeUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try {
      const { data } = await api.post('/resumes/me', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setResume(data);
      addToast('Resume uploaded securely!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Resume upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDownload = async () => {
    try {
      const res = await api.get('/resumes/me/download', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', resume?.originalFilename || 'resume.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch {
      addToast('Could not download resume', 'error');
    }
  };

  const handleDeleteResume = async () => {
    try {
      await api.delete('/resumes/me');
      setResume(null);
      addToast('Resume deleted', 'info');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not delete resume', 'error');
    }
  };

  if (loading) {
    return <div className="py-12 text-center text-sm text-[#718589]">Loading profile...</div>;
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <GlassCard className="p-6 lg:col-span-2">
        <h2 className="mb-4 text-lg font-bold text-[#183438]">Candidate Information</h2>
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">Full Name *</label>
              <input
                type="text"
                required
                value={form.fullName}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="input-aqua chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">Email ID *</label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="input-aqua chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">Phone Number</label>
              <input
                type="text"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 ..."
                className="input-aqua chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">Date of Birth</label>
              <input
                type="date"
                value={form.dateOfBirth}
                onChange={(e) => setForm({ ...form, dateOfBirth: e.target.value })}
                className="input-aqua chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">
                Technical Domain
              </label>
              <input
                type="text"
                value={form.technicalDomain}
                onChange={(e) => setForm({ ...form, technicalDomain: e.target.value })}
                className="input-aqua chat-message-input"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-[#183438]">
                LinkedIn Profile URL
              </label>
              <input
                type="url"
                value={form.linkedinUrl}
                onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
                placeholder="https://www.linkedin.com/in/..."
                className="input-aqua chat-message-input"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button type="submit" disabled={saving} className="btn-aqua">
              <Save className="h-4 w-4" />
              <span>{saving ? 'Saving...' : 'Save Profile'}</span>
            </button>
          </div>
        </form>
      </GlassCard>

      {/* Resume Upload */}
      <GlassCard className="p-6">
        <h2 className="mb-2 text-lg font-bold text-[#183438]">Resume</h2>
        <p className="mb-4 text-xs text-[#718589]">
          Private storage. Supported formats: PDF or DOCX (max 5 MB).
        </p>

        {resume ? (
          <div className="space-y-4 rounded-2xl border border-[#20CFCB]/30 bg-[#E8FAF9]/50 p-4">
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#123F46] text-[#63E6E2]">
                <FileText className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#183438]">
                  {resume.originalFilename}
                </p>
                <p className="text-xs text-[#718589]">
                  {(resume.fileSize / 1024).toFixed(1)} KB · Uploaded
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button onClick={handleDownload} className="btn-dark-teal flex-1 text-xs">
                <Download className="h-3.5 w-3.5" />
                Download
              </button>
              <button
                onClick={handleDeleteResume}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </button>
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#20CFCB]/35 p-6 text-center text-xs text-[#718589]">
            No resume uploaded yet.
          </div>
        )}

        <label className="btn-aqua mt-4 w-full cursor-pointer">
          <Upload className="h-4 w-4" />
          <span>{uploading ? 'Uploading...' : resume ? 'Replace Resume' : 'Upload Resume'}</span>
          <input
            type="file"
            accept=".pdf,.docx"
            onChange={handleResumeUpload}
            disabled={uploading}
            className="hidden"
          />
        </label>
      </GlassCard>
    </div>
  );
}
