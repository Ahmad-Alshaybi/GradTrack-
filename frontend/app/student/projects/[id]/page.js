"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/ui/DashboardLayout";
import StageProgress from "@/components/ui/StageProgress";
import ChatBox from "@/components/chat/ChatBox";
import { getProject, updateProject, createApprovalRequest } from "@/lib/api";
import toast from "react-hot-toast";
import { Save, Send, ArrowRight, Edit2, X } from "lucide-react";
import Link from "next/link";

export default function ProjectDetailPage() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [saving, setSaving] = useState(false);
  const [approvalNote, setApprovalNote] = useState("");
  const [sendingApproval, setSendingApproval] = useState(false);
  const [showApprovalForm, setShowApprovalForm] = useState(false);

  const loadProject = () => {
    getProject(id)
      .then((res) => {
        setProject(res.data);
        setTitle(res.data.title);
        setDescription(res.data.description || "");
      })
      .catch(() => toast.error("حدث خطأ في تحميل المشروع"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadProject(); }, [id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await updateProject(id, { title, description });
      setProject(res.data);
      setEditing(false);
      toast.success("تم حفظ التعديلات");
    } catch (err) {
      toast.error(err.response?.data?.detail || "حدث خطأ");
    } finally {
      setSaving(false);
    }
  };

  const handleApprovalRequest = async (e) => {
    e.preventDefault();
    setSendingApproval(true);
    try {
      await createApprovalRequest(id, { student_notes: approvalNote });
      toast.success("تم إرسال طلب الاعتماد بنجاح!");
      setShowApprovalForm(false);
      setApprovalNote("");
      loadProject();
    } catch (err) {
      toast.error(err.response?.data?.detail || "حدث خطأ");
    } finally {
      setSendingApproval(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout requiredRole="student">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
        </div>
      </DashboardLayout>
    );
  }

  if (!project) return null;

  const stageLabel = { planning: "التخطيط", development: "التطوير", testing: "الاختبار", delivery: "التسليم" };
  const canEdit = !project.planning_approved;
  const currentStageApproved = project[`${project.current_stage}_approved`];

  return (
    <DashboardLayout requiredRole="student">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link href="/student" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-lg">
          <ArrowRight className="w-5 h-5" />
          العودة للمشاريع
        </Link>

        {/* Project Info */}
        <div className="bg-white rounded-2xl shadow p-6 border border-slate-100">
          <div className="flex items-center justify-between mb-4">
            <h1 className="text-2xl font-bold text-slate-800">تفاصيل المشروع</h1>
            {canEdit && !editing && (
              <button onClick={() => setEditing(true)} className="flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-base">
                <Edit2 className="w-5 h-5" /> تعديل
              </button>
            )}
          </div>

          {editing ? (
            <div className="space-y-4">
              <div>
                <label className="block text-base font-semibold text-slate-600 mb-1">العنوان</label>
                <input value={title} onChange={(e) => setTitle(e.target.value)}
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-blue-500" />
              </div>
              <div>
                <label className="block text-base font-semibold text-slate-600 mb-1">الوصف</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
                  className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-lg focus:outline-none focus:border-blue-500 resize-none" />
              </div>
              <div className="flex gap-3">
                <button onClick={handleSave} disabled={saving}
                  className="flex items-center gap-2 bg-blue-700 text-white px-5 py-3 rounded-xl font-semibold transition">
                  <Save className="w-5 h-5" /> {saving ? "جاري الحفظ..." : "حفظ"}
                </button>
                <button onClick={() => { setEditing(false); setTitle(project.title); setDescription(project.description || ""); }}
                  className="flex items-center gap-2 bg-slate-100 text-slate-700 px-5 py-3 rounded-xl font-semibold transition">
                  <X className="w-5 h-5" /> إلغاء
                </button>
              </div>
            </div>
          ) : (
            <div>
              <h2 className="text-xl font-bold text-slate-700 mb-2">{project.title}</h2>
              <p className="text-slate-500 text-base mb-3">{project.description || "لا يوجد وصف"}</p>
              <div className="flex gap-4 text-base text-slate-500">
                <span>المشرف: <strong className="text-slate-700">{project.supervisor?.name}</strong></span>
              </div>
              {!canEdit && (
                <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl px-4 py-2 text-amber-700 text-base">
                  ⚠️ لا يمكن تعديل المشروع بعد اعتماد مرحلة التخطيط
                </div>
              )}
            </div>
          )}
        </div>

        <StageProgress project={project} />

        {/* Approval */}
        {!currentStageApproved && (
          <div className="bg-white rounded-2xl shadow p-6 border border-slate-100">
            <h3 className="font-bold text-xl text-slate-700 mb-3">
              طلب اعتماد مرحلة {stageLabel[project.current_stage]}
            </h3>
            {!showApprovalForm ? (
              <button onClick={() => setShowApprovalForm(true)}
                className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-3 rounded-xl font-semibold text-lg transition">
                <Send className="w-5 h-5" /> إرسال طلب الاعتماد
              </button>
            ) : (
              <form onSubmit={handleApprovalRequest} className="space-y-4">
                <div>
                  <label className="block text-base font-semibold text-slate-600 mb-1">ملاحظاتك للمشرف (اختياري)</label>
                  <textarea value={approvalNote} onChange={(e) => setApprovalNote(e.target.value)} rows={3}
                    placeholder="أضف أي ملاحظات للمشرف..."
                    className="w-full border-2 border-slate-200 rounded-xl px-4 py-3 text-base focus:outline-none focus:border-green-500 resize-none" />
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={sendingApproval}
                    className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-5 py-3 rounded-xl font-semibold transition">
                    {sendingApproval ? "جاري الإرسال..." : "إرسال الطلب"}
                  </button>
                  <button type="button" onClick={() => setShowApprovalForm(false)}
                    className="bg-slate-100 text-slate-700 px-5 py-3 rounded-xl font-semibold transition">
                    إلغاء
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {currentStageApproved && (
          <div className="bg-green-50 border border-green-200 rounded-2xl p-5">
            <p className="text-green-700 font-bold text-lg">
              ✅ تمت الموافقة على مرحلة {stageLabel[project.current_stage]}!
            </p>
          </div>
        )}

        <ChatBox projectId={id} />
      </div>
    </DashboardLayout>
  );
}
