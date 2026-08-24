import { Plus } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { OverdueBadge, PriorityBadge, StatusBadge } from "../components/Badges";
import { Loading } from "../components/Loading";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import type { Complaint, PaginatedResponse } from "../types/api";
import { categories } from "../utils/constants";

export function ComplaintsPage() {
  const { user } = useAuth();
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: "", priority: "", category: "", overdue: "" });

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      const params = user?.role === "ADMIN" ? filters : {};
      const res = await api.get<PaginatedResponse<Complaint>>("/complaints", { params });
      setComplaints(res.data.data);
      setLoading(false);
    };
    load();
  }, [filters, user?.role]);

  if (loading) return <Loading />;
  const detailBase = user?.role === "ADMIN" ? "/admin/complaints" : "/resident/complaints";

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Complaints</h1>
        {user?.role === "RESIDENT" && <Link className="btn-primary" to="/resident/complaints/new"><Plus size={16} /> New complaint</Link>}
      </div>
      {user?.role === "ADMIN" && (
        <div className="card grid gap-3 md:grid-cols-4">
          <select className="input" value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}><option value="">All statuses</option><option value="OPEN">Open</option><option value="IN_PROGRESS">In Progress</option><option value="RESOLVED">Resolved</option></select>
          <select className="input" value={filters.priority} onChange={(e) => setFilters({ ...filters, priority: e.target.value })}><option value="">All priorities</option><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></select>
          <select className="input" value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value })}><option value="">All categories</option>{categories.map((c) => <option key={c}>{c}</option>)}</select>
          <select className="input" value={filters.overdue} onChange={(e) => setFilters({ ...filters, overdue: e.target.value })}><option value="">Any overdue</option><option value="true">Overdue</option><option value="false">On track</option></select>
        </div>
      )}
      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        <table className="min-w-full divide-y divide-slate-200 text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase text-slate-500">
            <tr><th className="p-3">ID</th>{user?.role === "ADMIN" && <th className="p-3">Resident</th>}<th className="p-3">Category</th><th className="p-3">Priority</th><th className="p-3">Status</th><th className="p-3">Created</th><th className="p-3">Overdue</th><th className="p-3">Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {complaints.map((item) => (
              <tr key={item.id} className={item.priority === "HIGH" ? "bg-rose-50/40" : ""}>
                <td className="p-3 font-mono text-xs">{item.id.slice(-8)}</td>
                {user?.role === "ADMIN" && <td className="p-3">{item.resident?.name}</td>}
                <td className="p-3">{item.category}</td><td className="p-3"><PriorityBadge priority={item.priority} /></td><td className="p-3"><StatusBadge status={item.status} /></td><td className="p-3">{new Date(item.createdAt).toLocaleDateString()}</td><td className="p-3"><OverdueBadge overdue={item.isOverdue} /></td><td className="p-3"><Link className="text-brand" to={`${detailBase}/${item.id}`}>View</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
        {complaints.length === 0 && <div className="p-6 text-center text-sm text-slate-500">No complaints found.</div>}
      </div>
    </div>
  );
}
