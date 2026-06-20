"use client";
import { useEffect, useState } from "react";
import DashboardLayout from "@/components/ui/DashboardLayout";
import { getStudentProfile } from "@/lib/api";
import { User, Mail, Users } from "lucide-react";

export default function StudentProfile() {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    getStudentProfile().then((res) => setProfile(res.data)).catch(() => {});
  }, []);

  return (
    <DashboardLayout requiredRole="student">
      <div className="max-w-lg mx-auto">
        <h1 className="text-3xl font-bold text-slate-800 mb-6">ملفي الشخصي</h1>

        {profile ? (
          <div className="bg-white rounded-2xl shadow p-8 border border-slate-100 space-y-5">
            <div className="text-center mb-6">
              <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
                <User className="w-12 h-12 text-blue-700" />
              </div>
              <h2 className="text-2xl font-bold text-slate-800">{profile.name}</h2>
              <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-base font-medium">طالب</span>
            </div>

            <InfoRow icon={<Mail className="w-6 h-6" />} label="البريد الإلكتروني" value={profile.email} />
            <InfoRow icon={<Users className="w-6 h-6" />} label="المشرف" value={profile.supervisor_name || "غير محدد"} />
          </div>
        ) : (
          <div className="flex justify-center py-16"><div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-600 border-t-transparent" /></div>
        )}
      </div>
    </DashboardLayout>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex items-center gap-4 p-4 bg-slate-50 rounded-xl">
      <div className="text-blue-600">{icon}</div>
      <div>
        <p className="text-sm text-slate-500 font-medium">{label}</p>
        <p className="text-lg font-bold text-slate-800">{value}</p>
      </div>
    </div>
  );
}
