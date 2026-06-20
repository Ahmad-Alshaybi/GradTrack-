"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/ui/DashboardLayout";
import { getSupervisorProjects } from "@/lib/api";
import Link from "next/link";
import { ArrowLeft, FolderOpen } from "lucide-react";

const stageLabels = { planning: "التخطيط", development: "التطوير", testing: "الاختبار", delivery: "التسليم" };
const stageColors = { planning: "bg-yellow-100 text-yellow-700", development: "bg-blue-100 text-blue-700", testing: "bg-purple-100 text-purple-700", delivery: "bg-green-100 text-green-700" };

export default function SupervisorProjects() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getSupervisorProjects().then((res) => setProjects(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout requiredRole="supervisor">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">مشاريع طلابي</h1>

        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" /></div>
        ) : projects.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow">
            <FolderOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-xl text-slate-500">لا توجد مشاريع حتى الآن</p>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((p) => (
              <div key={p.id} className="bg-white rounded-2xl shadow p-5 border border-slate-100 hover:border-blue-200 transition">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-xl font-bold text-slate-800">{p.title}</h2>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${stageColors[p.current_stage]}`}>{stageLabels[p.current_stage]}</span>
                    </div>
                    <p className="text-slate-500">الطالب: <strong>{p.student?.name}</strong></p>
                  </div>
                  <Link href={`/supervisor/projects/${p.id}`}
                    className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2 rounded-xl font-medium text-base transition">
                    عرض <ArrowLeft className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
