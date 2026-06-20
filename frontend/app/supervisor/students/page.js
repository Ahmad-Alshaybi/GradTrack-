"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/ui/DashboardLayout";
import { getSupervisorStudents, resetStudentPassword } from "@/lib/api";
import toast from "react-hot-toast";
import { Users, RefreshCw } from "lucide-react";

export default function SupervisorStudents() {
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [resetting, setResetting] = useState(null);
  const [newPasswords, setNewPasswords] = useState({});

  useEffect(() => {
    getSupervisorStudents().then((res) => setStudents(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const handleReset = async (id) => {
    setResetting(id);
    try {
      const res = await resetStudentPassword(id);
      setNewPasswords((prev) => ({ ...prev, [id]: res.data.new_password }));
      toast.success("تم إعادة تعيين كلمة المرور");
    } catch {
      toast.error("حدث خطأ");
    } finally {
      setResetting(null);
    }
  };

  return (
    <DashboardLayout requiredRole="supervisor">
      <div className="max-w-3xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">طلابي</h1>

        {loading ? (
          <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" /></div>
        ) : students.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow">
            <Users className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-xl text-slate-500">لا يوجد طلاب مرتبطون بك</p>
          </div>
        ) : (
          <div className="space-y-4">
            {students.map((s) => (
              <div key={s.id} className="bg-white rounded-2xl shadow p-5 border border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xl font-bold text-slate-800">{s.name}</p>
                    <p className="text-slate-500">{s.email}</p>
                    {newPasswords[s.id] && (
                      <div className="mt-2 bg-green-50 border border-green-200 rounded-xl px-4 py-2">
                        <p className="text-green-700 font-bold">كلمة المرور الجديدة: <span className="font-mono">{newPasswords[s.id]}</span></p>
                        <p className="text-green-600 text-sm">أبلغ الطالب بهذه الكلمة</p>
                      </div>
                    )}
                  </div>
                  <button
                    onClick={() => handleReset(s.id)}
                    disabled={resetting === s.id}
                    className="flex items-center gap-2 bg-orange-50 hover:bg-orange-100 text-orange-700 px-4 py-3 rounded-xl font-semibold transition"
                  >
                    <RefreshCw className={`w-5 h-5 ${resetting === s.id ? "animate-spin" : ""}`} />
                    إعادة تعيين كلمة المرور
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
