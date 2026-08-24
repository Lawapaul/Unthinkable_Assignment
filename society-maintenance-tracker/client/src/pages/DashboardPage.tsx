import { useEffect, useMemo, useState } from "react";
import { Cell, Pie, PieChart, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";
import { api } from "../services/api";
import type { ApiResponse, Complaint, Dashboard, PaginatedResponse } from "../types/api";
import { useAuth } from "../context/AuthContext";
import { Loading } from "../components/Loading";
import { OverdueBadge, PriorityBadge, StatusBadge } from "../components/Badges";

const colors = ["#2563eb", "#f59e0b", "#10b981", "#ef4444", "#6366f1"];

export function DashboardPage() {
  const { user } = useAuth();
  const [adminData, setAdminData] = useState<Dashboard | null>(null);
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      if (user?.role === "ADMIN") {
        const res = await api.get<ApiResponse<Dashboard>>("/dashboard");
        setAdminData(res.data.data);
      } else {
        const res = await api.get<PaginatedResponse<Complaint>>("/complaints");
        setComplaints(res.data.data);
      }
      setLoading(false);
    };
    load();
  }, [user?.role]);

  const residentStats = useMemo(() => ({
    total: complaints.length,
    open: complaints.filter((c) => c.status === "OPEN").length,
    inProgress: complaints.filter((c) => c.status === "IN_PROGRESS").length,
    resolved: complaints.filter((c) => c.status === "RESOLVED").length,
    overdue: complaints.filter((c) => c.isOverdue).length
  }), [complaints]);

  if (loading) return <Loading />;

  if (user?.role === "ADMIN" && adminData) {
    return (
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Admin dashboard</h1>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <Kpi label="Total" value={adminData.totalComplaints} />
          <Kpi label="Open" value={adminData.openComplaints} />
          <Kpi label="In Progress" value={adminData.inProgressComplaints} />
          <Kpi label="Resolved" value={adminData.resolvedComplaints} />
          <Kpi label="Overdue" value={adminData.overdueComplaints} urgent />
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card h-80"><h2 className="font-semibold">Complaints by status</h2><ResponsiveContainer><PieChart><Pie data={adminData.complaintsByStatus} dataKey="count" nameKey="status" outerRadius={90}>{adminData.complaintsByStatus.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer></div>
          <div className="card h-80"><h2 className="font-semibold">Complaints by category</h2><ResponsiveContainer><BarChart data={adminData.complaintsByCategory}><XAxis dataKey="category" /><YAxis allowDecimals={false} /><Tooltip /><Bar dataKey="count" fill="#2563eb" /></BarChart></ResponsiveContainer></div>
        </div>
        <section className="card">
          <h2 className="mb-3 font-semibold">Urgent overdue complaints</h2>
          <div className="space-y-3">
            {adminData.urgentOverdue.length === 0 && <p className="text-sm text-slate-500">No overdue complaints.</p>}
            {adminData.urgentOverdue.map((item) => (
              <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-red-100 bg-red-50 p-3">
                <div><div className="font-medium">{item.category}</div><div className="text-sm text-slate-600">{item.resident?.name} · {item.description}</div></div>
                <div className="flex gap-2"><PriorityBadge priority={item.priority} /><StatusBadge status={item.status} /></div>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold">Resident dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <Kpi label="My Complaints" value={residentStats.total} />
        <Kpi label="Open" value={residentStats.open} />
        <Kpi label="In Progress" value={residentStats.inProgress} />
        <Kpi label="Resolved" value={residentStats.resolved} />
        <Kpi label="Overdue" value={residentStats.overdue} urgent />
      </div>
      <section className="card">
        <h2 className="mb-3 font-semibold">Recent complaints</h2>
        <div className="space-y-3">
          {complaints.slice(0, 5).map((item) => (
            <div key={item.id} className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3 last:border-0">
              <div><div className="font-medium">{item.category}</div><div className="text-sm text-slate-500">{item.description}</div></div>
              <div className="flex gap-2"><StatusBadge status={item.status} /><OverdueBadge overdue={item.isOverdue} /></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Kpi({ label, value, urgent = false }: { label: string; value: number; urgent?: boolean }) {
  return <div className={`card ${urgent ? "border-red-200" : ""}`}><div className="text-sm text-slate-500">{label}</div><div className={`mt-2 text-3xl font-semibold ${urgent ? "text-red-600" : ""}`}>{value}</div></div>;
}
