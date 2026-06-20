"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import DashboardLayout from "@/components/ui/DashboardLayout";
import StageProgress from "@/components/ui/StageProgress";
import ChatBox from "@/components/chat/ChatBox";
import { getSupervisorProject, approveRequest, rejectRequest } from "@/lib/api";
import toast from "react-hot-toast";
import { ArrowRight, CheckCircle, XCircle, Clock } from "lucide-react";
import Link from "next/link";

const statusColors = {
  pending: "bg-yellow-100 text-yellow-700",
  approved: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
};
const statusLabels = { pending: "معلّق", approved: "معتمد", rejected: "مرفوض" };

export default function SupervisorProjectDetail() {
  const { id } = useParams();
  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [noteFor, setNoteFor] = useState({});

  const load = () => {
    getSupervisorProject(id)
      .then((res) => setProject(res.data))
      .catch(() => toast.error("حدث خطأ"))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [id]);

  const handleApprove = async (arId) => {
    setProcessingId(arId);
    try {
      await approveRequest(arId, { supervisor_notes: noteFor[arId] || "" });
      toast.success("تمت الموافقة بنجاح");
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "حدث خطأ");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (arId) => {
    if (!noteFor[arId]?.trim()) {
      toast.error("يجب كتابة سبب الرفض");
      return;
    }
    setProcessingId(arId);
    try {
      await rejectRequest(arId, { supervisor_notes: noteFor[arId] });
      toast.success("تم الرفض");
      load();
    } catch (err) {
      toast.error(err.response?.data?.detail || "حدث خطأ");
    } finally {
      setProcessingId(null);
    }
  };

  if (loading) {
    return (
      <DashboardLayout requiredRole="supervisor">
        <div className="flex items-center justify-center py-20">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" />
        </div>
      </DashboardLayout>
    );
  }

  if (!project) return null;

  const stageLabel = { planning: "التخطيط", development: "التطوير", testing: "الاختبار", delivery: "التسليم" };
  const pendingRequests = (project.approval_requests || []).filter((r) => r.status === "pending");

  return (
    <DashboardLayout requiredRole="supervisor">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link href="/supervisor/projects" className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 font-medium text-lg">
          <ArrowRight className="w-5 h-5" /> العودة للمشاريع
        </Link>

        {/* Info */}
        <div className="bg-white rounded-2xl shadow p-6 border border-slate-100">
          <h1 className="text-2xl font-bold text-slate-800 mb-2">{project.title}</h1>
          <p className="text-slate-500 mb-4">{project.description || "لا يوجد وصف"}</p>
          <div className="flex gap-6 text-base text-slate-600">
            <span>الطالب: <strong>{project.student?.name}</strong></span>
            <span>البريد: <strong>{project.student?.email}</strong></span>
          </div>
        </div>

        <StageProgress project={project} />

        {/* Pending Approval Requests */}
        {pendingRequests.length > 0 && (
          <div className="bg-white rounded-2xl shadow p-6 border border-slate-100">
            <h2 className="text-xl font-bold text-slate-700 mb-4 flex items-center gap-2">
              <Clock className="w-6 h-6 text-yellow-600" />
              طلبات الاعتماد المعلّقة
            </h2>
            <div className="space-y-4">
              {pendingRequests.map((ar) => (
                <div key={ar.id} className="border border-yellow-200 bg-yellow-50 rounded-xl p-4">
                  <p className="font-bold text-lg text-slate-700 mb-1">
                    مرحلة: {stageLabel[ar.stage] || ar.stage}
                  </p>
                  {ar.student_notes && (
                    <p className="text-slate-600 mb-3">ملاحظات الطالب: {ar.student_notes}</p>
                  )}
                  <div className="mb-3">
                    <label className="block text-base font-semibold text-slate-600 mb-1">ملاحظاتك (مطلوبة عند الرفض)</label>
                    <textarea
                      value={noteFor[ar.id] || ""}
                      onChange={(e) => setNoteFor((prev) => ({ ...prev, [ar.id]: e.target.value }))}
                      rows={2}
                      placeholder="أضف ملاحظاتك..."
                      className="w-full border-2 border-slate-200 rounded-xl px-4 py-2 text-base focus:outline-none focus:border-blue-500 resize-none"
                    />
                  </div>
                  <div className="flex gap-3">
                    <button
                      onClick={() => handleApprove(ar.id)}
                      disabled={processingId === ar.id}
                      className="flex items-center gap-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-5 py-3 rounded-xl font-semibold transition"
                    >
                      <CheckCircle className="w-5 h-5" /> قبول
                    </button>
                    <button
                      onClick={() => handleReject(ar.id)}
                      disabled={processingId === ar.id}
                      className="flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white px-5 py-3 rounded-xl font-semibold transition"
                    >
                      <XCircle className="w-5 h-5" /> رفض
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All requests history */}
        <div className="bg-white rounded-2xl shadow p-6 border border-slate-100">
          <h2 className="text-xl font-bold text-slate-700 mb-4">سجل طلبات الاعتماد</h2>
          {(project.approval_requests || []).length === 0 ? (
            <p className="text-slate-400">لا توجد طلبات حتى الآن</p>
          ) : (
            <div className="space-y-3">
              {project.approval_requests.map((ar) => (
                <div key={ar.id} className="flex items-center gap-4 p-3 rounded-xl border border-slate-100">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${statusColors[ar.status]}`}>
                    {statusLabels[ar.status]}
                  </span>
                  <span className="text-slate-700 font-medium">{stageLabel[ar.stage] || ar.stage}</span>
                  {ar.supervisor_notes && <span className="text-slate-500 text-sm">{ar.supervisor_notes}</span>}
                </div>
              ))}
            </div>
          )}
        </div>

        <ChatBox projectId={id} />
      </div>
    </DashboardLayout>
  );
}
