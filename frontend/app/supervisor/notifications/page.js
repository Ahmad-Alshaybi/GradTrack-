"use client";
import { useEffect } from "react";
import DashboardLayout from "@/components/ui/DashboardLayout";
import { getNotifications, markNotificationRead } from "@/lib/api";
import { useNotificationStore } from "@/lib/store";
import { Bell, CheckCircle } from "lucide-react";

export default function NotificationsPage() {
  const { notifications, setNotifications, markRead } = useNotificationStore();

  useEffect(() => {
    getNotifications().then((res) => setNotifications(res.data)).catch(() => {});
  }, []);

  const handleRead = async (id) => {
    await markNotificationRead(id).catch(() => {});
    markRead(id);
  };

  return (
    <DashboardLayout>
      <div className="max-w-2xl mx-auto">
        <h1 className="text-3xl font-bold text-slate-800 mb-6 flex items-center gap-3">
          <Bell className="w-8 h-8 text-blue-600" /> الإشعارات
        </h1>

        {notifications.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-2xl shadow">
            <Bell className="w-16 h-16 text-slate-300 mx-auto mb-4" />
            <p className="text-xl text-slate-500">لا توجد إشعارات</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map((n) => (
              <div
                key={n.id}
                onClick={() => !n.is_read && handleRead(n.id)}
                className={`bg-white rounded-2xl shadow p-5 border transition cursor-pointer ${
                  n.is_read ? "border-slate-100 opacity-70" : "border-blue-200 hover:border-blue-400"
                }`}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-3 h-3 rounded-full mt-2 flex-shrink-0 ${n.is_read ? "bg-slate-300" : "bg-blue-600"}`} />
                  <div className="flex-1">
                    <p className="font-bold text-lg text-slate-800">{n.title}</p>
                    {n.body && <p className="text-slate-500 mt-1">{n.body}</p>}
                    <p className="text-sm text-slate-400 mt-2">
                      {n.created_at ? new Date(n.created_at).toLocaleString("ar-SA") : ""}
                    </p>
                  </div>
                  {n.is_read && <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
