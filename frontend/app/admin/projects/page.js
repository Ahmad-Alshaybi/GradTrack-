"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/ui/DashboardLayout";
import { getAdminProjects } from "@/lib/api";
import { FolderOpen } from "lucide-react";

const stageLabels = { planning: "التخطيط", development: "التطوير", testing: "الاختبار", delivery: "التسليم" };
const stageColors = { planning: "bg-yellow-100 text-yellow-700", development: "bg-blue-100 text-blue-700", testing: "bg-purple-100 text-purple-700", delivery: "bg-green-100 text-green-700" };

export default function AdminProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAdminProjects().then((res) => setProjects(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout requiredRole="super_admin">
      <div className="max-w-5xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">جميع المشاريع</h1>

        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" /></div>
        ) : projects.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow">
            <FolderOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-xl text-slate-500">لا توجد مشاريع</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow overflow-hidden">
            <table className="w-full text-right">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {["المشروع", "الطالب", "المشرف", "المرحلة", "الحالة"].map((h) => (
                    <th key={h} className="px-5 py-4 text-base font-bold text-slate-600">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {projects.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50">
                    <td className="px-5 py-4 font-semibold text-slate-800">{p.title}</td>
                    <td className="px-5 py-4 text-slate-600">{p.student?.name}</td>
                    <td className="px-5 py-4 text-slate-600">{p.supervisor?.name}</td>
                    <td className="px-5 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${stageColors[p.current_stage]}`}>{stageLabels[p.current_stage]}</span>
                    </td>
                    <td className="px-5 py-4">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${p.status === "active" ? "bg-green-100 text-green-700" : "bg-slate-100 text-slate-600"}`}>
                        {p.status === "active" ? "نشط" : p.status}
                      </span>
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
