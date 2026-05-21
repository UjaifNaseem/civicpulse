import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Play } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchIssues } from '../api/issues.js';
import IssueCard from '../components/IssueCard.jsx';

const CATEGORIES = [
  { key: 'All', label: 'All' },
  { key: 'Roads', label: 'Roads 🚧' },
  { key: 'Lights', label: 'Lights 💡' },
  { key: 'Garbage', label: 'Garbage 🗑️' },
  { key: 'Water', label: 'Water 💧' },
  { key: 'Drainage', label: 'Drainage' },
  { key: 'Parks', label: 'Parks 🌳' },
  { key: 'Noise', label: 'Noise 🔊' },
  { key: 'Other', label: 'Other' },
];

export default function Home() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('newest');
  const [searchParams] = useSearchParams();
  const q = (searchParams.get('q') || '').toLowerCase().trim();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        setLoading(true);
        const params = {};
        if (category !== 'All') params.category = category;
        const { data } = await fetchIssues(params);
        if (!cancelled) setIssues(data);
      } catch {
        toast.error('Could not load reports');
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [category]);

  const filtered = useMemo(() => {
    let list = [...issues];
    if (sort === 'oldest') list.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
    else list.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    if (q) {
      list = list.filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          (i.description && i.description.toLowerCase().includes(q)) ||
          (i.city && i.city.toLowerCase().includes(q))
      );
    }
    return list;
  }, [issues, sort, q]);

  const recent = filtered.slice(0, 6);
  const activityItems = [...issues]
    .sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt))
    .slice(0, 5);

  return (
    <div>
      <section className="bg-[#F0FBF7] border-b border-primary/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h1 className="text-4xl sm:text-5xl font-bold text-navy leading-tight">
              Stronger Communities,
              <br />
              <span className="text-primary italic font-semibold">Smarter Solutions</span>
            </h1>
            <p className="mt-4 text-lg text-[#6B7280] max-w-lg">
              Report civic issues in your neighbourhood, track progress, and help local teams resolve
              them faster — without leaving your browser.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                to="/report"
                className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-primary/90 shadow-sm"
              >
                Report an Issue
                <ChevronRight className="w-5 h-5" />
              </Link>
              <Link
                to="/about#how"
                className="inline-flex items-center gap-2 border-2 border-primary text-primary px-6 py-3 rounded-xl font-semibold hover:bg-white"
              >
                <Play className="w-5 h-5" />
                How It Works
              </Link>
            </div>
          </div>
          <div className="flex justify-center lg:justify-end">
            <CityIllustration className="w-full max-w-md" />
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map((c) => (
              <button
                key={c.key}
                type="button"
                onClick={() => setCategory(c.key)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                  category === c.key
                    ? 'bg-primary text-white'
                    : 'bg-white border border-gray-200 text-[#6B7280] hover:border-primary/40'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <label htmlFor="sort" className="text-sm text-[#6B7280]">
              Sort by
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm bg-white focus:ring-2 focus:ring-primary/30 outline-none"
            >
              <option value="newest">Newest</option>
              <option value="oldest">Oldest</option>
            </select>
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          <div className="lg:w-[70%]">
            <h2 className="text-xl font-bold text-navy mb-4">Recent Reports</h2>
            {loading ? (
              <p className="text-[#6B7280]">Loading…</p>
            ) : recent.length === 0 ? (
              <p className="text-[#6B7280]">No reports match your filters.</p>
            ) : (
              <div className="space-y-4">
                {recent.map((issue) => (
                  <IssueCard key={issue._id} issue={issue} />
                ))}
              </div>
            )}
            <div className="mt-8">
              <Link
                to="/activity"
                className="inline-flex items-center justify-center px-6 py-3 rounded-xl border-2 border-primary text-primary font-semibold hover:bg-primary/5"
              >
                View All Reports
              </Link>
            </div>
          </div>

          <aside className="lg:w-[30%] space-y-6">
            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h3 className="font-bold text-navy mb-4">Community Impact</h3>
              <ul className="space-y-3 text-sm">
                <li className="flex justify-between">
                  <span className="text-[#6B7280]">Reported</span>
                  <span className="font-semibold">1,248</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-[#6B7280]">Verified</span>
                  <span className="font-semibold text-primary">892</span>
                </li>
                <li className="flex justify-between">
                  <span className="text-[#6B7280]">Resolved</span>
                  <span className="font-semibold">645</span>
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm">
              <h3 className="font-bold text-navy mb-4">Recent Activity</h3>
              <ul className="space-y-3">
                {activityItems.map((i) => (
                  <li key={i._id} className="flex gap-3 text-sm">
                    <span className="mt-1.5 w-2 h-2 rounded-full bg-primary shrink-0" />
                    <div>
                      <p className="text-[#111827] font-medium line-clamp-2">{i.title}</p>
                      <p className="text-xs text-[#6B7280]">
                        {i.status} · {new Date(i.updatedAt || i.createdAt).toLocaleString()}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-primary text-white rounded-2xl p-6 shadow-sm">
              <h3 className="font-bold text-lg mb-2">Make a Difference</h3>
              <p className="text-sm text-white/90 mb-4">
                Your confirmations help prioritise real problems on the ground.
              </p>
              <Link
                to="/report"
                className="inline-block bg-white text-primary font-semibold px-4 py-2 rounded-lg text-sm"
              >
                Submit a report
              </Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

function CityIllustration({ className }) {
  return (
    <svg className={className} viewBox="0 0 400 280" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <defs>
        <linearGradient id="g1" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#1A9E7F" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#0D1B2A" stopOpacity="0.15" />
        </linearGradient>
      </defs>
      <rect width="400" height="280" rx="16" fill="#E8F8F3" />
      <path d="M40 220 L360 220 L360 240 L40 240 Z" fill="url(#g1)" />
      <rect x="50" y="120" width="45" height="100" fill="#0D1B2A" opacity="0.85" rx="4" />
      <rect x="105" y="90" width="55" height="130" fill="#1A9E7F" opacity="0.9" rx="4" />
      <rect x="175" y="70" width="60" height="150" fill="#0D1B2A" opacity="0.8" rx="4" />
      <rect x="250" y="100" width="50" height="120" fill="#1A9E7F" opacity="0.85" rx="4" />
      <rect x="315" y="130" width="45" height="90" fill="#0D1B2A" opacity="0.75" rx="4" />
      <circle cx="200" cy="55" r="28" fill="#FBBF24" opacity="0.9" />
      <path
        d="M60 200 Q120 160 200 175 T340 185"
        stroke="#1A9E7F"
        strokeWidth="4"
        fill="none"
        opacity="0.5"
      />
      <rect x="160" y="195" width="80" height="25" rx="6" fill="#FFFFFF" opacity="0.95" />
      <rect x="175" y="185" width="50" height="15" rx="4" fill="#1A9E7F" />
    </svg>
  );
}
