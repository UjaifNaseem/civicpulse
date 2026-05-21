import { useCallback, useEffect, useMemo, useState } from 'react';
import { LayoutDashboard, List, Users as UsersIcon, Trash2 } from 'lucide-react';
import toast from 'react-hot-toast';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import api from '../api/axios.js';
import {
  fetchAdminUsers,
  updateIssueStatus,
  deleteIssue,
} from '../api/admin.js';

const STATUSES = ['Pending', 'Verified', 'In Progress', 'Resolved', 'Rejected'];

export default function AdminPanel() {
  const [section, setSection] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [issues, setIssues] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadAll = useCallback(async () => {
    try {
      const [s, iss, u] = await Promise.all([
        api.get('/api/admin/stats'),
        api.get('/api/admin/issues'),
        fetchAdminUsers(),
      ]);
      setStats(s.data);
      setIssues(iss.data);
      setUsers(u.data);
    } catch {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const chartData = useMemo(() => {
    const cats = [
      'Roads',
      'Lights',
      'Garbage',
      'Water',
      'Drainage',
      'Parks',
      'Noise',
      'Other',
    ];
    return cats.map((name) => ({
      name,
      count: issues.filter((i) => i.category === name).length,
    }));
  }, [issues]);

  const onStatusChange = async (id, status) => {
    try {
      const { data } = await updateIssueStatus(id, { status });
      setIssues((prev) => prev.map((i) => (i._id === id ? data : i)));
      const s = await api.get('/api/admin/stats');
      setStats(s.data);
      toast.success('Status updated');
    } catch {
      toast.error('Update failed');
    }
  };

  const onDelete = async (id) => {
    if (!confirm('Delete this issue permanently?')) return;
    try {
      await deleteIssue(id);
      setIssues((prev) => prev.filter((i) => i._id !== id));
      const s = await api.get('/api/admin/stats');
      setStats(s.data);
      toast.success('Issue deleted');
    } catch {
      toast.error('Delete failed');
    }
  };

  const sidebar = (
    <aside className="w-full lg:w-56 shrink-0 bg-navy text-white rounded-2xl p-4 lg:min-h-[480px]">
      <p className="text-xs uppercase tracking-wider text-white/50 px-2 mb-4">Admin</p>
      <nav className="space-y-1">
        {[
          { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
          { id: 'issues', label: 'Issues', icon: List },
          { id: 'users', label: 'Users', icon: UsersIcon },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSection(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left text-sm font-medium transition-colors ${
              section === item.id ? 'bg-primary text-white' : 'text-white/80 hover:bg-white/10'
            }`}
          >
            <item.icon className="w-5 h-5 shrink-0" />
            {item.label}
          </button>
        ))}
      </nav>
    </aside>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-navy mb-6">Admin panel</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {sidebar}

        <div className="flex-1 min-w-0">
          {loading ? (
            <p className="text-[#6B7280]">Loading…</p>
          ) : section === 'dashboard' ? (
            <>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                {[
                  { label: 'Total', value: stats?.total ?? 0 },
                  { label: 'Verified', value: stats?.verified ?? 0, accent: 'text-primary' },
                  { label: 'Resolved', value: stats?.resolved ?? 0 },
                  { label: 'Pending', value: stats?.pending ?? 0, warn: true },
                ].map((c) => (
                  <div
                    key={c.label}
                    className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm"
                  >
                    <p className="text-sm text-[#6B7280]">{c.label}</p>
                    <p
                      className={`text-3xl font-bold mt-1 ${
                        c.accent || (c.warn ? 'text-[#D97706]' : 'text-navy')
                      }`}
                    >
                      {c.value}
                    </p>
                  </div>
                ))}
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 p-6 shadow-sm h-80">
                <h2 className="font-semibold text-navy mb-4">Issues by category</h2>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} stroke="#6B7280" />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} stroke="#6B7280" />
                    <Tooltip />
                    <Bar dataKey="count" fill="#1A9E7F" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </>
          ) : section === 'issues' ? (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-[#6B7280]">
                    <th className="px-4 py-3 font-medium">Title</th>
                    <th className="px-4 py-3 font-medium">Category</th>
                    <th className="px-4 py-3 font-medium">Status</th>
                    <th className="px-4 py-3 font-medium">Priority</th>
                    <th className="px-4 py-3 font-medium">Date</th>
                    <th className="px-4 py-3 font-medium">Delete</th>
                  </tr>
                </thead>
                <tbody>
                  {issues.map((issue) => (
                    <tr key={issue._id} className="border-b border-gray-50 hover:bg-surface/50">
                      <td className="px-4 py-3 font-medium text-[#111827] max-w-[200px] truncate">
                        {issue.title}
                      </td>
                      <td className="px-4 py-3">{issue.category}</td>
                      <td className="px-4 py-3">
                        <select
                          value={issue.status}
                          onChange={(e) => onStatusChange(issue._id, e.target.value)}
                          className="border border-gray-200 rounded-lg px-2 py-1 text-xs bg-white"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="px-4 py-3">{issue.priority}</td>
                      <td className="px-4 py-3 text-[#6B7280] whitespace-nowrap">
                        {new Date(issue.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3">
                        <button
                          type="button"
                          onClick={() => onDelete(issue._id)}
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                          aria-label="Delete"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-100 text-left text-[#6B7280]">
                    <th className="px-4 py-3 font-medium">Name</th>
                    <th className="px-4 py-3 font-medium">Email</th>
                    <th className="px-4 py-3 font-medium">Role</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id} className="border-b border-gray-50">
                      <td className="px-4 py-3 font-medium">{u.name}</td>
                      <td className="px-4 py-3">{u.email}</td>
                      <td className="px-4 py-3 capitalize">{u.role}</td>
                      <td className="px-4 py-3 text-[#6B7280]">
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
