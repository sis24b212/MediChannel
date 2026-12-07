'use client';

import { useEffect, useState } from 'react';
import { authFetch } from '../../../lib/api';

export default function ManagerNoticesFeedbackPage() {
  const [notices, setNotices] = useState([]);
  const [feedback, setFeedback] = useState([]);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', priority: 'NORMAL' });

  async function load() {
    setError('');
    try {
      const [nList, fPage] = await Promise.all([
        authFetch('/api/manager/notices'),
        authFetch('/api/manager/feedback?page=0&size=20'),
      ]);
      setNotices(nList || []);
      setFeedback(fPage?.content || []);
    } catch (err) {
      setError(err.message || 'Failed to load notices and feedback.');
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function handleSubmitNotice(e) {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await authFetch(`/api/manager/notices/${editingId}`, {
          method: 'PUT',
          body: JSON.stringify(form),
        });
      } else {
        await authFetch('/api/manager/notices', {
          method: 'POST',
          body: JSON.stringify(form),
        });
      }
      setEditingId(null);
      setForm({ title: '', content: '', priority: 'NORMAL' });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  function startEdit(notice) {
    setEditingId(notice.id);
    setForm({
      title: notice.title || '',
      content: notice.content || '',
      priority: notice.priority || 'NORMAL',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEdit() {
    setEditingId(null);
    setForm({ title: '', content: '', priority: 'NORMAL' });
  }

  async function toggleNoticeActive(id, active) {
    setError('');
    try {
      await authFetch(`/api/manager/notices/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ active }),
      });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function moderate(id, moderationStatus) {
    setError('');
    try {
      await authFetch(`/api/manager/feedback/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ moderationStatus }),
      });
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="space-y-8">
      {error && (
        <div className="p-3 text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg">
          {error}
        </div>
      )}

      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-4">
        <h1 className="text-lg font-bold text-slate-900">
          {editingId ? 'Edit Hospital Notice' : 'Publish Hospital Notice'}
        </h1>
        <form onSubmit={handleSubmitNotice} className="space-y-3">
          <input
            required
            placeholder="Notice title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <textarea
            required
            rows={3}
            placeholder="Notice content..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          <div className="flex items-center gap-3">
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white"
            >
              <option value="NORMAL">Normal</option>
              <option value="IMPORTANT">Important</option>
              <option value="URGENT">Urgent</option>
            </select>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-teal-700 rounded-lg hover:bg-teal-800"
            >
              {editingId ? 'Save Changes' : 'Publish Notice'}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={cancelEdit}
                className="px-3 py-2 text-xs font-medium text-slate-600 border border-slate-300 rounded-lg hover:bg-slate-50"
              >
                Cancel
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Manage Hospital Notices</h2>
        {notices.length === 0 ? (
          <p className="text-xs text-slate-500">No hospital notices published yet.</p>
        ) : (
          notices.map((n) => (
            <div
              key={n.id}
              className="py-3 border-b border-slate-100 flex flex-wrap items-start justify-between gap-3 text-xs"
            >
              <div className="space-y-1 max-w-2xl">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-slate-900">{n.title}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 font-medium">
                    {n.priority}
                  </span>
                  <span
                    className={`px-2 py-0.5 rounded font-semibold ${
                      n.active
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {n.active ? 'Published' : 'Unpublished'}
                  </span>
                </div>
                <p className="text-slate-600">{n.content}</p>
              </div>
              <div className="space-x-3 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(n)}
                  className="text-teal-700 font-semibold hover:underline"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => toggleNoticeActive(n.id, !n.active)}
                  className={`font-semibold hover:underline ${
                    n.active ? 'text-amber-700' : 'text-emerald-700'
                  }`}
                >
                  {n.active ? 'Unpublish' : 'Publish'}
                </button>
              </div>
            </div>
          ))
        )}
      </section>

      <section className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
        <h2 className="text-base font-semibold text-slate-900">Moderate Patient Feedback</h2>
        {feedback.length === 0 ? (
          <p className="text-xs text-slate-500">No patient feedback submitted yet.</p>
        ) : (
          feedback.map((f) => (
            <div
              key={f.id}
              className="py-3 border-b border-slate-100 flex flex-wrap items-center justify-between gap-3 text-xs"
            >
              <div>
                <p className="font-semibold text-slate-900">
                  {f.doctorName ? `${f.doctorName} · ` : ''}Rating: {f.rating}/5 · Status: {f.moderationStatus}
                </p>
                {f.patientName && <p className="text-slate-400">By {f.patientName}</p>}
                <p className="text-slate-600 mt-0.5">{f.comment}</p>
              </div>
              <div className="space-x-2">
                <button type="button" onClick={() => moderate(f.id, 'APPROVED')} className="text-emerald-700 font-semibold hover:underline">Approve</button>
                <button type="button" onClick={() => moderate(f.id, 'HIDDEN')} className="text-amber-700 font-semibold hover:underline">Hide</button>
                <button type="button" onClick={() => moderate(f.id, 'DELETED')} className="text-red-600 font-semibold hover:underline">Delete</button>
              </div>
            </div>
          ))
        )}
      </section>
    </div>
  );
}