import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost/api";

const api = axios.create({
  baseURL: API_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach token automatically
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = localStorage.getItem("token");
    if (token) config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(err);
  }
);

export default api;

// Auth
export const login = (email, password) => api.post("/auth/login", { email, password });
export const register = (data) => api.post("/auth/register", data);
export const getMe = () => api.get("/auth/me");

// Student
export const getStudentProjects = () => api.get("/student/projects");
export const createProject = (data) => api.post("/student/projects", data);
export const getProject = (id) => api.get(`/student/projects/${id}`);
export const updateProject = (id, data) => api.put(`/student/projects/${id}`, data);
export const createApprovalRequest = (id, data) => api.post(`/student/projects/${id}/approval-request`, data);
export const getStudentProfile = () => api.get("/student/profile");

// Supervisor
export const getSupervisorDashboard = () => api.get("/supervisor/dashboard");
export const getSupervisorProjects = () => api.get("/supervisor/projects");
export const getSupervisorProject = (id) => api.get(`/supervisor/projects/${id}`);
export const approveRequest = (id, data) => api.post(`/supervisor/approval-requests/${id}/approve`, data);
export const rejectRequest = (id, data) => api.post(`/supervisor/approval-requests/${id}/reject`, data);
export const getSupervisorStudents = () => api.get("/supervisor/students");
export const resetStudentPassword = (id) => api.post(`/supervisor/students/${id}/reset-password`);

// Admin
export const getAdminDashboard = () => api.get("/admin/dashboard");
export const getAdminUsers = () => api.get("/admin/users");
export const getAdminProjects = () => api.get("/admin/projects");
export const createSupervisor = (data) => api.post("/admin/supervisors", data);
export const toggleUserStatus = (id) => api.put(`/admin/users/${id}/status`);
export const adminResetPassword = (id) => api.post(`/admin/users/${id}/reset-password`);

// Chat
export const getMessages = (projectId) => api.get(`/projects/${projectId}/messages`);
export const sendMessage = (projectId, body) => api.post(`/projects/${projectId}/messages`, { body });

// Notifications
export const getNotifications = () => api.get("/notifications");
export const markNotificationRead = (id) => api.put(`/notifications/${id}/read`);
