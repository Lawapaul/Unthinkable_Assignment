import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { AppLayout } from "./layouts/AppLayout";
import { ComplaintDetailPage } from "./pages/ComplaintDetailPage";
import { ComplaintsPage } from "./pages/ComplaintsPage";
import { DashboardPage } from "./pages/DashboardPage";
import { LoginPage } from "./pages/LoginPage";
import { NewComplaintPage } from "./pages/NewComplaintPage";
import { NoticesPage } from "./pages/NoticesPage";
import { RegisterPage } from "./pages/RegisterPage";

export function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route element={<ProtectedRoute role="RESIDENT" />}>
        <Route element={<AppLayout />}>
          <Route path="/resident/dashboard" element={<DashboardPage />} />
          <Route path="/resident/complaints" element={<ComplaintsPage />} />
          <Route path="/resident/complaints/new" element={<NewComplaintPage />} />
          <Route path="/resident/complaints/:id" element={<ComplaintDetailPage />} />
          <Route path="/resident/notices" element={<NoticesPage />} />
        </Route>
      </Route>
      <Route element={<ProtectedRoute role="ADMIN" />}>
        <Route element={<AppLayout />}>
          <Route path="/admin/dashboard" element={<DashboardPage />} />
          <Route path="/admin/complaints" element={<ComplaintsPage />} />
          <Route path="/admin/complaints/:id" element={<ComplaintDetailPage />} />
          <Route path="/admin/notices" element={<NoticesPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}
