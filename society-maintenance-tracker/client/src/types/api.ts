export type Role = "RESIDENT" | "ADMIN";
export type ComplaintStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED";
export type ComplaintPriority = "LOW" | "MEDIUM" | "HIGH";

export type User = {
  id: string;
  name: string;
  email: string;
  role: Role;
};

export type ComplaintHistory = {
  id: string;
  status: ComplaintStatus;
  previousStatus?: ComplaintStatus | null;
  note?: string | null;
  createdAt: string;
  actor: Pick<User, "id" | "name" | "role">;
};

export type Complaint = {
  id: string;
  residentId: string;
  category: string;
  description: string;
  photoUrl?: string | null;
  priority: ComplaintPriority;
  status: ComplaintStatus;
  isOverdue: boolean;
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string | null;
  resident?: Pick<User, "id" | "name" | "email">;
  history?: ComplaintHistory[];
};

export type Notice = {
  id: string;
  title: string;
  content: string;
  isImportant: boolean;
  createdAt: string;
  updatedAt: string;
  createdBy?: Pick<User, "id" | "name">;
};

export type Dashboard = {
  totalComplaints: number;
  openComplaints: number;
  inProgressComplaints: number;
  resolvedComplaints: number;
  overdueComplaints: number;
  complaintsByCategory: { category: string; count: number }[];
  complaintsByStatus: { status: string; count: number }[];
  urgentOverdue: Complaint[];
};

export type ApiResponse<T> = { success: true; data: T };
export type PaginatedResponse<T> = ApiResponse<T[]> & {
  pagination: { page: number; limit: number; total: number; totalPages: number };
};
