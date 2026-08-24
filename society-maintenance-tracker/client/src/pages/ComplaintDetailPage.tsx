import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ComplaintTimeline } from "../components/ComplaintTimeline";
import { OverdueBadge, PriorityBadge, StatusBadge } from "../components/Badges";
import { Loading } from "../components/Loading";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import type { ApiResponse, Complaint, ComplaintPriority, ComplaintStatus } from "../types/api";

export function ComplaintDetailPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [priority, setPriority] = useState<ComplaintPriority>("LOW");
  const [status, setStatus] = useState<ComplaintStatus>("OPEN");
  const [note, setNote] = useState("");

  const load = async () => {
    const res = await api.get<ApiResponse<Complaint>>(`/complaints/${id}`);
    setComplaint(res.data.data);
    setPriority(res.data.data.priority);
    setStatus(res.data.data.status);
  };
  useEffect(() => { load(); }, [id]);

  if (!complaint) return <Loading />;

  return (
    <div className="space-y-4">
      <button className="text-sm text-brand" onClick={() => navigate(-1)}>Back</button>
      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <section className="card space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div><h1 className="text-2xl font-semibold">{complaint.category}</h1><p className="mt-1 text-slate-600">{complaint.description}</p></div>
            <div className="flex gap-2"><StatusBadge status={complaint.status} /><PriorityBadge priority={complaint.priority} /><OverdueBadge overdue={complaint.isOverdue} /></div>
          </div>
          {complaint.photoUrl && <img src={complaint.photoUrl} alt="Complaint" className="max-h-96 rounded-lg border border-slate-200 object-cover" />}
          <ComplaintTimeline history={complaint.history ?? []} />
        </section>
        {user?.role === "ADMIN" && (
          <aside className="card h-fit space-y-4">
            <h2 className="font-semibold">Admin actions</h2>
            <div><label className="text-sm font-medium">Priority</label><select className="input mt-1" value={priority} onChange={(e) => setPriority(e.target.value as ComplaintPriority)}><option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option></select><button className="btn-secondary mt-2 w-full" onClick={async () => { await api.patch(`/complaints/${id}/priority`, { priority }); await load(); }}>Update priority</button></div>
            <div><label className="text-sm font-medium">Status</label><select className="input mt-1" value={status} onChange={(e) => setStatus(e.target.value as ComplaintStatus)}><option value="OPEN">Open</option><option value="IN_PROGRESS">In Progress</option><option value="RESOLVED">Resolved</option></select></div>
            <textarea className="input min-h-24" placeholder="Status note" value={note} onChange={(e) => setNote(e.target.value)} />
            <button className="btn-primary w-full" onClick={async () => { if (confirm("Update complaint status and notify resident?")) { await api.patch(`/complaints/${id}/status`, { status, note }); setNote(""); await load(); } }}>Update status</button>
          </aside>
        )}
      </div>
    </div>
  );
}
