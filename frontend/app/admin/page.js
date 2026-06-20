"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/ui/DashboardLayout";
import { getAdminDashboard } from "@/lib/api";
import { Users, FolderOpen, UserCheck, BarChart3 } from "lucide-react";

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getAdminDashboard().then((res) => setStats(res.data)).catch(() => {});
  }, []);

  return (
    <DashboardLayout requiredRole="super_admin">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">لوحة تحكم المسؤول</h1>

        {stats ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard icon={<Users className="w-8 h-8" />} label="إجمالي المستخدمين" value={stats.total_users} color="blue" />
            <StatCard icon={<UserCheck className="w-8 h-8" />} label="الطلاب" value={stats.total_students} color="green" />
            <StatCard icon={<BarChart3 className="w-8 h-8" />} label="المشرفون" value={stats.total_supervisors} color="purple" />
            <StatCard icon={<FolderOpen className="w-8 h-8" />} label="المشاريع" value={stats.total_projects} color="orange" />
          </div>
        ) : (
          <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" /></div>
        )}
      </div>
    </DashboardLayout>
  );
}

function StatCard({ icon, label, value, color }) {
  const colors = { blue: "bg-blue-50 text-blue-700", green: "bg-green-50 text-green-700", purple: "bg-purple-50 text-purple-700", orange: "bg-orange-50 text-orange-700" };
  return (
    <div className={`rounded-2xl p-5 ${colors[color]} flex flex-col gap-2 shadow-sm`}>
      <div className="opacity-70">{icon}</div>
      <p className="text-4xl font-bold">{value}</p>
      <p className="text-base font-medium opacity-80">{label}</p>
    </div>
  );
}
