import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import { fetchIssues } from '../api/issues.js';

export default function Activity() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await fetchIssues();
        const sorted = [...data].sort(
          (a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt)
        );
        if (!cancelled) setItems(sorted);
      } catch {
        toast.error('Could not load activity');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-10">
      <h1 className="text-2xl font-bold text-navy mb-2">Activity</h1>
      <p className="text-[#6B7280] mb-8">Recent updates across civic reports.</p>

      {loading ? (
        <p className="text-[#6B7280]">Loading…</p>
      ) : (
        <ul className="space-y-4">
          {items.map((issue) => (
            <li
              key={issue._id}
              className="flex gap-4 p-4 bg-white rounded-xl border border-gray-100 shadow-sm"
            >
              <span className="mt-1.5 w-2.5 h-2.5 rounded-full bg-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <Link to={`/issues/${issue._id}`} className="font-semibold text-[#111827] hover:text-primary">
                  {issue.title}
                </Link>
                <p className="text-sm text-[#6B7280] mt-1">
                  Status: <span className="font-medium text-navy">{issue.status}</span>
                  {' · '}
                  {new Date(issue.updatedAt || issue.createdAt).toLocaleString()}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
