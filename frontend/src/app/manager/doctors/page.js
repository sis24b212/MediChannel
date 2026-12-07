'use client';

import { useEffect, useState } from 'react';
import { authFetch } from '../../../lib/api';
import { ErrorState, LoadingState } from '../../../components/UiStates';

export default function ManagerDoctorsPage() {
  const [doctors, setDoctors] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    authFetch('/api/manager/doctors')
      .then((data) => setDoctors(data || []))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const filtered = doctors.filter((d) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      d.fullName?.toLowerCase().includes(q) ||
      d.specializationName?.toLowerCase().includes(q) ||
      d.slmcRegNo?.toLowerCase().includes(q)
    );
  });

  if (loading) return <LoadingState message="Loading doctor profiles..." />;
  if (error) return <ErrorState message={error} />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Doctor Profiles</h1>
          <p className="text-xs text-slate-500">
            All registered consultant profiles, specializations, and consultation fees.
          </p>
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by name, specialty, or SLMC..."
          className="w-full sm:w-72 rounded-lg border border-slate-300 px-3 py-2 text-xs"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-xl p-8 text-center text-sm text-slate-500">
          No doctor profiles found.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className="bg-white border border-slate-200 rounded-xl p-5 space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-slate-900">{doc.fullName}</h2>
                  <p className="text-xs font-medium text-teal-700">
                    {doc.specializationName} · <span className="font-mono">{doc.slmcRegNo}</span>
                  </p>
                </div>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                    doc.active
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {doc.active ? 'Active' : 'Inactive'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-3 rounded-lg">
                <div>
                  <span className="text-slate-400 block">Email</span>
                  <span className="font-medium text-slate-800 break-all">{doc.email}</span>
                </div>
                <div>
                  <span className="text-slate-400 block">Consultation Fee</span>
                  <span className="font-semibold text-slate-800">
                    LKR {Number(doc.consultationFee || 0).toLocaleString()}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block">Qualifications</span>
                  <span className="font-medium text-slate-800">{doc.qualifications}</span>
                </div>
              </div>

              {doc.bio && (
                <p className="text-xs text-slate-600 leading-relaxed">{doc.bio}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}