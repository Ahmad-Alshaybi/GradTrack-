"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/ui/DashboardLayout";
import { getAdminUsers, createSupervisor, toggleUserStatus, adminResetPassword } from "@/lib/api";
import toast from "react-hot-toast";
import { Plus, UserX, UserCheck, RefreshCw } from "lucide-react";

const roleLabels = { student: "طالب", supervisor: "مشرف", super_admin: "مسؤول" };
const roleColors = { student: "bg-blue-100 text-blue-700", supervisor: "bg-green-100 text-green-700", super_admin: "bg-purple-100 text-purple-700" };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [creating, setCreating] = useState(false);
  const [passwords, setPasswords] = useState({});

  const load = () => {
    getAdminUsers().then((res) => setUsers(res.data)).catch(() => {}).finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await createSupervisor(form);
      toast.success("تم إنشاء حساب المشرف");
      setShowForm(false);
      setForm({ name: "", email: "", password: "" });
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "حدث خطأ");
    } finally {
      setCreating(false);
    }
  };

  const handleToggle = async (id) => {
    try {
      const res = await toggleUserStatus(id);
      setUsers((prev) => prev.map((u) => u.id === id ? { ...u, status: res.data.status } : u));
      toast.success("تم تحديث الحالة");
    } catch {
      toast.error("حدث خطأ");
    }
  };

  const handleReset = async (id) => {
    try {
      const res = await adminResetPassword(id);
      setPasswords((prev) => ({ ...prev, [id]: res.data.new_password }));
      toast.success("تم إعادة تعيين كلمة المرور");
    } catch {
      toast.error("حدث خطأ");
    }
  };

  return (
    <DashboardLayout requiredRole="super_admin">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-slate-800">إدارة المستخدمين</h1>
          <button onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-xl font-semibold text-lg transition shadow">
            <Plus className="w-6 h-6" /> إضافة مشرف
          </button>
        </div>

        {showForm && (
          <div className="bg-white rounded-2xl shadow p-6 mb-6 border border-blue-100">
            <h2 className="text-xl font-bold text-slate-700 mb-4">إنشاء حساب مشرف</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              {[["name", "الاسم الكامل"], ["email", "البريد الإلكتروني"], ["password", "كلمة المرور"]].map(([field, label]) => (
                <div key={field}>
                  <label className="block text-base font-semibold text-slate-600 mb-1">{label}</label>
                  <input type={field === "password" ? "password" : field === "email" ? "email" : "text"}
                    value={form[field]} onChange={(e) => setForm({ ...form, [field]: e.target.value })} required
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-blue-500" />
                </div>
              ))}
              <div className="flex gap-3">
                <button type="submit" disabled={creating}
                  className="bg-blue-700 text-white px-6 py-3 rounded-xl font-semibold text-lg transition">
                  {creating ? "جاري الإنشاء..." : "إنشاء الحساب"}
                </button>
                <button type="button" onClick={() => setShowForm(false)}
                  className="bg-slate-100 text-slate-700 px-6 py-3 rounded-xl font-semibold text-lg transition">
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" /></div>
        ) : (
          <div className="bg-white rounded-2xl shadow overflow-hidden">
            <table className="w-full text-right">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["الاسم", "البريد الإلكتروني", "الدور", "الحالة", "الإجراءات"].map((h) => (
                    <th key={h} className="px-5 py-4 text-base font-bold text-slate-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-slate-800">{u.name}</td>
                    <td className="px-5 py-4 text-slate-600">{u.email}</td>
                    <td className="px-5 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${roleColors[u.role]}`}>{roleLabels[u.role]}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${u.status === "active" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                        {u.status === "active" ? "نشط" : "معطّل"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      {u.role !== "super_admin" && (
                        <div className="flex gap-2 flex-wrap">
                          <button onClick={() => handleToggle(u.id)}
                            className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium bg-slate-100 hover:bg-slate-200 transition">
                            {u.status === "active" ? <><UserX className="w-4 h-4" /> تعطيل</> : <><UserCheck className="w-4 h-4" /> تفعيل</>}
                          </button>
                          <button onClick={() => handleReset(u.id)}
                            className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm font-medium bg-orange-50 hover:bg-orange-100 text-orange-700 transition">
                            <RefreshCw className="w-4 h-4" /> إعادة كلمة المرور
                          </button>
                          {passwords[u.id] && (
                            <span className="text-green-700 font-mono text-sm bg-green-50 px-2 py-1 rounded">
                              {passwords[u.id]}
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
