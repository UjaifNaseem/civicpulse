import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { MapPin, User, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import { fetchIssueById, confirmIssue, disputeIssue } from '../api/issues.js';
import { useAuth } from '../context/AuthContext.jsx';

function badge(status) {
  const map = {
    Pending: 'bg-[#FEF3C7] text-[#D97706]',
    Verified: 'bg-[#D1FAE5] text-[#065F46]',
    'In Progress': 'bg-blue-50 text-blue-700',
    Resolved: 'bg-gray-100 text-gray-700',
    Rejected: 'bg-red-50 text-red-700',
  };
  return map[status] || 'bg-gray-100 text-gray-700';
}

function pBadge(priority) {
  const map = {
    Low: 'bg-gray-100 text-gray-700',
    Medium: 'bg-blue-50 text-blue-700',
    High: 'bg-[#FFF7ED] text-[#EA580C]',
    Critical: 'bg-[#FEE2E2] text-[#DC2626]',
  };
  return map[priority] || 'bg-gray-100 text-gray-700';
}

const getImageSrc = (img) => {
  if (!img) return null;
  if (img.startsWith('http')) return img;
  if (img.startsWith('uploads/') || img.startsWith('/uploads/')) {
    return `http://localhost:5000/${img.replace(/^\//, '')}`;
  }
  return `http://localhost:5000/uploads/${img}`;
};

export default function IssueDetail() {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const [issue, setIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [acting, setActing] = useState(false);

  const load = async () => {
    try {
      const { data } = await fetchIssueById(id);
      setIssue(data);
    } catch {
      toast.error('Issue not found');
      setIssue(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const reporterId =
    issue?.reportedBy && typeof issue.reportedBy === 'object'
      ? issue.reportedBy._id
      : issue?.reportedBy;
  const isOwner = isAuthenticated && user && reporterId && String(reporterId) === String(user.id);

  const hasConfirmed =
    isAuthenticated &&
    issue?.confirmations?.some((c) => String(c.userId?._id || c.userId) === String(user?.id));
  const hasDisputed =
    isAuthenticated &&
    issue?.disputes?.some((c) => String(c.userId?._id || c.userId) === String(user?.id));

  const handleConfirm = async () => {
    setActing(true);
    try {
      const { data } = await confirmIssue(id);
      setIssue(data);
      toast.success('Thanks for confirming');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not confirm');
    } finally {
      setActing(false);
    }
  };

  const handleDispute = async () => {
    setActing(true);
    try {
      const { data } = await disputeIssue(id);
      setIssue(data);
      toast.success('Feedback recorded');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not dispute');
    } finally {
      setActing(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-[#6B7280]">Loading…</div>
    );
  }

  if (!issue) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-16 text-center text-[#6B7280]">Not found.</div>
    );
  }

  const img = issue.images?.[0];
  const headerImg = getImageSrc(img);
  const confCount = issue.confirmations?.length ?? 0;
  const progress = Math.min(confCount / 3, 1);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 pb-16">
      <div className="w-full max-h-64 h-56 sm:h-64 rounded-b-2xl overflow-hidden bg-surface -mx-4 sm:mx-0 sm:rounded-2xl border border-gray-100">
        {headerImg ? (
          <>
            {headerImg && (
              <img
                src={headerImg}
                alt={issue.title}
                onError={(e) => (e.target.style.display = 'none')}
                className="w-full h-full object-cover"
              />
            )}
          </>
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#6B7280]">
            No image uploaded
          </div>
        )}
      </div>

      <div className="mt-6 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827]">{issue.title}</h1>
          <div className="flex flex-wrap gap-2 mt-3">
            <span className={`text-xs font-semibold px-2 py-1 rounded ${pBadge(issue.priority)}`}>
              {issue.priority}
            </span>
            <span className={`text-xs font-semibold px-2 py-1 rounded ${badge(issue.status)}`}>
              {issue.status}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-6 space-y-2 text-sm text-[#6B7280]">
        <p className="flex items-center gap-2">
          <MapPin className="w-4 h-4 shrink-0" />
          {[issue.address, issue.city, issue.state, issue.pincode].filter(Boolean).join(', ')}
        </p>
        <p className="flex items-center gap-2">
          <User className="w-4 h-4 shrink-0" />
          Reported by{' '}
          <span className="text-[#111827] font-medium">
            {issue.reportedBy?.name || 'Citizen'}
          </span>
        </p>
        <p className="flex items-center gap-2">
          <Calendar className="w-4 h-4 shrink-0" />
          {new Date(issue.createdAt).toLocaleString()}
        </p>
      </div>

      <div className="mt-8 prose prose-sm max-w-none">
        <h2 className="text-lg font-semibold text-navy mb-2">Description</h2>
        <p className="text-[#374151] whitespace-pre-wrap">{issue.description}</p>
      </div>

      {isAuthenticated && !isOwner && (
        <div className="mt-8 flex flex-wrap gap-4">
          <button
            type="button"
            disabled={acting || hasConfirmed || hasDisputed}
            onClick={handleConfirm}
            className="px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-primary/90 disabled:opacity-50"
          >
            {hasConfirmed ? 'Confirmed' : 'Confirm issue'}
          </button>
          <button
            type="button"
            disabled={acting || hasConfirmed || hasDisputed}
            onClick={handleDispute}
            className="px-6 py-3 rounded-xl border-2 border-gray-300 text-[#111827] font-semibold hover:bg-gray-50 disabled:opacity-50"
          >
            {hasDisputed ? 'Disputed' : 'Dispute'}
          </button>
        </div>
      )}

      <div className="mt-10">
        <h3 className="text-sm font-semibold text-navy mb-2">Verification progress</h3>
        <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-primary transition-all"
            style={{ width: `${progress * 100}%` }}
          />
        </div>
        <p className="text-sm text-[#6B7280] mt-2">
          {confCount} / 3 community confirmations
        </p>
      </div>

      {issue.adminNote ? (
        <div className="mt-8 rounded-xl bg-[#F0FBF7] border border-primary/20 p-4">
          <p className="text-sm font-semibold text-primary mb-1">Admin note</p>
          <p className="text-sm text-[#111827]">{issue.adminNote}</p>
        </div>
      ) : null}
    </div>
  );
}
