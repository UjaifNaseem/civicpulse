import { Link } from 'react-router-dom';
import { MapPin, Shield, MessageCircle, Clock } from 'lucide-react';

function statusBadge(status) {
  const map = {
    Pending: 'bg-[#FEF3C7] text-[#D97706]',
    Verified: 'bg-[#D1FAE5] text-[#065F46]',
    'In Progress': 'bg-blue-50 text-blue-700',
    Resolved: 'bg-gray-100 text-gray-700',
    Rejected: 'bg-red-50 text-red-700',
  };
  return map[status] || 'bg-gray-100 text-gray-700';
}

function priorityBadge(priority) {
  const map = {
    Low: 'bg-gray-100 text-gray-700',
    Medium: 'bg-blue-50 text-blue-700',
    High: 'bg-[#FFF7ED] text-[#EA580C]',
    Critical: 'bg-[#FEE2E2] text-[#DC2626]',
  };
  return map[priority] || 'bg-gray-100 text-gray-700';
}

function formatTime(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  const now = new Date();
  const diff = (now - d) / 1000;
  if (diff < 3600) return `${Math.max(1, Math.floor(diff / 60))}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return d.toLocaleDateString();
}

const getImageSrc = (img) => {
  if (!img) return null;
  if (img.startsWith('http')) return img;
  if (img.startsWith('uploads/') || img.startsWith('/uploads/')) {
    return `http://localhost:5000/${img.replace(/^\//, '')}`;
  }
  return `http://localhost:5000/uploads/${img}`;
};

export default function IssueCard({ issue }) {
  const img = issue.images?.[0];
  const imgSrc = getImageSrc(img);
  const locationStr = [issue.city, issue.state].filter(Boolean).join(', ') || issue.address;

  return (
    <Link
      to={`/issues/${issue._id}`}
      className="flex flex-col sm:flex-row gap-4 p-4 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
    >
      <div className="relative w-full sm:w-[120px] h-[80px] shrink-0 rounded-xl overflow-hidden bg-surface">
        {imgSrc ? (
          <img src={imgSrc} alt="" className="w-full h-full object-cover" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-[#6B7280] text-xs">
            No image
          </div>
        )}
        <span
          className={`absolute bottom-1 left-1 text-[10px] font-semibold px-2 py-0.5 rounded ${statusBadge(
            issue.status
          )}`}
        >
          {issue.status}
        </span>
      </div>

      <div className="flex-1 min-w-0 flex flex-col">
        <div className="flex justify-between gap-2 items-start">
          <h3 className="font-bold text-[#111827] line-clamp-2">{issue.title}</h3>
          <span
            className={`shrink-0 text-xs font-semibold px-2 py-1 rounded ${priorityBadge(
              issue.priority
            )}`}
          >
            {issue.priority}
          </span>
        </div>
        <p className="text-sm text-[#6B7280] mt-1 flex items-center gap-1">
          <MapPin className="w-4 h-4 shrink-0" />
          <span className="truncate">{locationStr}</span>
        </p>
        <div className="mt-auto pt-3 flex items-center gap-4 text-xs text-[#6B7280]">
          <span className="inline-flex items-center gap-1">
            <Shield className="w-4 h-4 text-primary" />
            {issue.confirmations?.length ?? 0}
          </span>
          <span className="inline-flex items-center gap-1">
            <MessageCircle className="w-4 h-4 text-primary" />
            {issue.disputes?.length ?? 0}
          </span>
          <span className="inline-flex items-center gap-1 ml-auto">
            <Clock className="w-4 h-4" />
            {formatTime(issue.createdAt)}
          </span>
        </div>
      </div>
    </Link>
  );
}
