"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/ui/DashboardLayout";
import { getSupervisorDashboard } from "@/lib/api";
import { FolderOpen, Users, Clock, TrendingUp } from "lucide-react";

export default function SupervisorDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    getSupervisorDashboard().then((res) => setStats(res.data)).catch(() => {});
  }, []);

  const stageLabels = { planning: "التخطيط", development: "التطوير", testing: "الاختبار", delivery: "التسليم" };

  return (
    <DashboardLayout requiredRole="supervisor">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">لوحة التحكم</h1>

        {stats ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              <StatCard icon={<FolderOpen className="w-8 h-8" />} label="إجمالي المشاريع" value={stats.total_projects} color="blue" />
              <StatCard icon={<Users className="w-8 h-8" />} label="الطلاب" value={stats.total_students} color="green" />
              <StatCard icon={<Clock className="w-8 h-8" />} label="طلبات معلّقة" value={stats.pending_approvals} color="yellow" />
            </div>

            <div className="bg-white rounded-2xl shadow p-6 border border-slate-100">
              <h2 className="text-xl font-bold text-slate-700 mb-4 flex items-center gap-2">
                <TrendingUp className="w-6 h-6 text-blue-600" /> توزيع المشاريع حسب المرحلة
              </h2>
              <div className="space-y-3">
                {Object.entries(stats.projects_by_stage || {}).map(([stage, count]) => (
                  <div key={stage} className="flex items-center gap-4">
                    <span className="w-24 text-base font-medium text-slate-600">{stageLabels[stage]}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-4">
                      <div
                        className="bg-blue-600 h-4 rounded-full transition-all"
                        style={{ width: stats.total_projects ? `${(count / stats.total_projects) * 100}%` : "0%" }}
                      />
                    </div>
                    <span className="text-base font-bold text-slate-700 w-8">{count}</span>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="flex justify-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

function StatCard({ icon, label, value, color }) {
  const colors = {
    blue: "bg-blue-50 text-blue-700",
    green: "bg-green-50 text-green-700",
    yellow: "bg-yellow-50 text-yellow-700",
  };
  return (
    <div className={`rounded-2xl p-5 ${colors[color]} flex items-center gap-4 shadow-sm`}>
      <div className="opacity-70">{icon}</div>
      <div>
        <p className="text-4xl font-bold">{value}</p>
        <p className="text-base font-medium mt-1 opacity-80">{label}</p>
      </div>
    </div>
  );
}
