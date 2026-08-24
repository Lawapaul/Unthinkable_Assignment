import { Pin, Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import { api } from "../services/api";
import type { ApiResponse, Notice } from "../types/api";

export function NoticesPage() {
  const { user } = useAuth();
  const [notices, setNotices] = useState<Notice[]>([]);
  const [form, setForm] = useState({ title: "", content: "", isImportant: false });
  const load = async () => {
    const res = await api.get<ApiResponse<Notice[]>>("/notices");
    setNotices(res.data.data);
  };
  useEffect(() => { load(); }, []);
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Notice board</h1>
      {user?.role === "ADMIN" && (
        <form className="card grid gap-3" onSubmit={async (e) => {
          e.preventDefault();
          await api.post("/notices", form);
          setForm({ title: "", content: "", isImportant: false });
          await load();
        }}>
          <input className="input" placeholder="Title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <textarea className="input min-h-24" placeholder="Content" value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} />
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isImportant} onChange={(e) => setForm({ ...form, isImportant: e.target.checked })} /> Important pinned notice</label>
          <button className="btn-primary w-fit"><Plus size={16} /> Create notice</button>
        </form>
      )}
      <div className="grid gap-3">
        {notices.map((notice) => (
          <article key={notice.id} className={`card ${notice.isImportant ? "border-amber-300 bg-amber-50" : ""}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 font-semibold">{notice.isImportant && <Pin size={16} />} {notice.title}</h2>
                <p className="mt-2 text-sm text-slate-700">{notice.content}</p>
                <p className="mt-3 text-xs text-slate-500">{new Date(notice.createdAt).toLocaleString()} by {notice.createdBy?.name}</p>
              </div>
              {user?.role === "ADMIN" && <button className="btn-secondary px-3" onClick={async () => { await api.delete(`/notices/${notice.id}`); await load(); }}><Trash2 size={16} /></button>}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
