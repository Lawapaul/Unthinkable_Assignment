import { Bell, ClipboardList, LayoutDashboard, LogOut, Megaphone } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export function AppLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const base = user?.role === "ADMIN" ? "/admin" : "/resident";
  const links = [
    { to: `${base}/dashboard`, label: "Dashboard", icon: LayoutDashboard },
    { to: `${base}/complaints`, label: "Complaints", icon: ClipboardList },
    { to: `${base}/notices`, label: "Notices", icon: Megaphone }
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-slate-200 bg-white p-4 md:block">
        <div className="mb-8 flex items-center gap-2 text-lg font-semibold"><Bell size={20} /> Society Tracker</div>
        <nav className="space-y-1">
          {links.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={({ isActive }) => `flex items-center gap-3 rounded-md px-3 py-2 text-sm ${isActive ? "bg-blue-50 text-brand" : "text-slate-600 hover:bg-slate-100"}`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="md:pl-64">
        <header className="sticky top-0 z-10 flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
          <div>
            <div className="text-sm text-slate-500">{user?.role}</div>
            <div className="font-semibold">{user?.name}</div>
          </div>
          <button className="btn-secondary" onClick={() => { logout(); navigate("/login"); }}><LogOut size={16} /> Logout</button>
        </header>
        <main className="p-4 lg:p-6"><Outlet /></main>
      </div>
    </div>
  );
}
