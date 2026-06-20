"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/ui/DashboardLayout";
import { getStudentProjects, createProject } from "@/lib/api";
import Link from "next/link";
import toast from "react-hot-toast";
import { Plus, FolderOpen, ArrowLeft, Clock, CheckCircle, AlertCircle } from "lucide-react";

const stageLabels = {
  planning: "التخطيط",
  development: "التطوير",
  testing: "الاختبار",
  delivery: "التسليم",
};

const stageColors = {
  planning: "bg-yellow-100 text-yellow-700",
  development: "bg-blue-100 text-blue-700",
  testing: "bg-purple-100 text-purple-700",
  delivery: "bg-green-100 text-green-700",
};

export default function StudentPage() {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    getStudentProjects()
      .then((res) => setProjects(res.data))
      .catch(() => toast.error("حدث خطأ في تحميل المشاريع"))
      .finally(() => setLoading(false));
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    try {
      const res = await createProject({ title: title.trim(), description: description.trim() });
      setProjects((prev) => [...prev, res.data]);
      setTitle("");
      setDescription("");
      setShowForm(false);
      toast.success("تم إنشاء المشروع بنجاح!");
    } catch (err) {
      toast.error(err.response?.data?.detail || "حدث خطأ");
    } finally {
      setCreating(false);
    }
  };

  return (
    <DashboardLayout requiredRole="student">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-slate-800">مشاريعي</h1>
            <p className="text-slate-500 mt-1">تابع تقدم مشاريع تخرجك</p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 bg-blue-700 hover:bg-blue-800 text-white px-5 py-3 rounded-xl font-semibold text-lg transition shadow"
          >
            <Plus className="w-6 h-6" />
            مشروع جديد
          </button>
        </div>

        {/* Create Form */}
        {showForm && (
          <div className="bg-white rounded-2xl shadow p-6 mb-6 border border-blue-100">
            <h2 className="text-xl font-bold text-slate-700 mb-4">إنشاء مشروع جديد</h2>
            <form onSubmit={handleCreate} className="space-y-4">
              <div>
                <label className="block text-base font-semibold text-slate-600 mb-1">عنوان المشروع *</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                  placeholder="أدخل عنوان مشروعك"
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-base font-semibold text-slate-600 mb-1">وصف المشروع</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                  placeholder="وصف مختصر للمشروع..."
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-blue-500 resize-none"
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={creating}
                  className="bg-blue-700 hover:bg-blue-800 disabled:bg-blue-400 text-white px-6 py-3 rounded-xl font-semibold text-lg transition"
                >
                  {creating ? "جاري الإنشاء..." : "إنشاء المشروع"}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-6 py-3 rounded-xl font-semibold text-lg transition"
                >
                  إلغاء
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Projects List */}
        {loading ? (
          <div className="text-center py-16">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent mx-auto mb-4" />
            <p className="text-slate-500 text-lg">جاري التحميل...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow">
            <FolderOpen className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-xl text-slate-500">لا توجد مشاريع حتى الآن</p>
            <p className="text-slate-400 mt-2">أنشئ مشروعك الأول بالضغط على الزر أعلاه</p>
          </div>
        ) : (
          <div className="space-y-4">
            {projects.map((project) => (
              <div
                key={project.id}
                className="bg-white rounded-2xl shadow p-5 border border-slate-100 hover:border-blue-200 transition"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h2 className="text-xl font-bold text-slate-800">{project.title}</h2>
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold ${stageColors[project.current_stage]}`}>
                        {stageLabels[project.current_stage]}
                      </span>
                    </div>
                    {project.description && (
                      <p className="text-slate-500 text-base mb-3">{project.description}</p>
                    )}
                    <div className="flex items-center gap-2 text-slate-500 text-sm">
                      <span>المشرف: {project.supervisor?.name || "—"}</span>
                    </div>
                  </div>
                  <Link
                    href={`/student/projects/${project.id}`}
                    className="flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 px-4 py-2 rounded-xl font-medium text-base transition"
                  >
                    عرض التفاصيل
                    <ArrowLeft className="w-4 h-4" />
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
