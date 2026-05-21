import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import api from '../api/axios.js';
import IssueCard from '../components/IssueCard.jsx';

export default function Dashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await api.get('/api/issues/my-issues');
        if (!cancelled) setIssues(res.data);
      } catch {
        toast.error('Could not load your reports');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const stats = useMemo(() => {
    const total = issues.length;
    const verified = issues.filter((i) => i.status === 'Verified').length;
    const pending = issues.filter((i) => i.status === 'Pending').length;
    const resolved = issues.filter((i) => i.status === 'Resolved').length;
    return { total, verified, pending, resolved };
  }, [issues]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <h1 className="text-2xl font-bold text-navy mb-2">My Reports</h1>
      <p className="text-[#6B7280] mb-8">Track everything you&apos;ve submitted in one place.</p>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {[
          { label: 'Total', value: stats.total, color: 'text-navy' },
          { label: 'Verified', value: stats.verified, color: 'text-primary' },
          { label: 'Pending', value: stats.pending, color: 'text-[#D97706]' },
          { label: 'Resolved', value: stats.resolved, color: 'text-gray-700' },
        ].map((s) => (
          <div key={s.label} className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
            <p className="text-sm text-[#6B7280]">{s.label}</p>
            <p className={`text-3xl font-bold mt-1 ${s.color}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {loading ? (
        <p className="text-[#6B7280]">Loading…</p>
      ) : issues.length === 0 ? (
        <div className="bg-white border border-dashed border-gray-200 rounded-2xl p-10 text-center">
          <p className="text-[#6B7280] mb-4">You haven&apos;t submitted any reports yet.</p>
          <Link
            to="/report"
            className="inline-flex items-center justify-center px-6 py-3 rounded-xl bg-primary text-white font-semibold"
          >
            Report an issue
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {issues.map((issue) => (
            <IssueCard key={issue._id} issue={issue} />
          ))}
        </div>
      )}
    </div>
  );
}
