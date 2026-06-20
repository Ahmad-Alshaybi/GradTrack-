"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "./Sidebar";
import { useNotificationStore } from "@/lib/store";
import { getNotifications } from "@/lib/api";
import { createNotificationSocket } from "@/lib/ws";
import toast from "react-hot-toast";
import { Bell } from "lucide-react";

export default function DashboardLayout({ children, requiredRole }) {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const { setNotifications, addNotification } = useNotificationStore();

  useEffect(() => {
    const token = localStorage.getItem("token");
    const storedUser = JSON.parse(localStorage.getItem("user") || "null");

    if (!token || !storedUser) {
      router.replace("/login");
      return;
    }

    if (requiredRole && storedUser.role !== requiredRole) {
      router.replace("/login");
      return;
    }

    setUser(storedUser);

    // Load notifications
    getNotifications()
      .then((res) => setNotifications(res.data))
      .catch(() => {});

    // WebSocket for real-time notifications
    const ws = createNotificationSocket(token, (data) => {
      if (data.type === "notification") {
        addNotification(data.data);
        toast(data.data.title, { icon: "🔔" });
      }
    });

    return () => ws.close();
  }, []);

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen" dir="rtl">
      <Sidebar user={user} />
      <main className="flex-1 mr-64 p-6 overflow-y-auto min-h-screen">
        {children}
      </main>
    </div>
  );
}
