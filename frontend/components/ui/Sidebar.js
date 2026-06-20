"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useNotificationStore } from "@/lib/store";
import {
  LayoutDashboard, FolderOpen, Users, Bell, LogOut,
  GraduationCap, User, BookOpen, CheckSquare,
} from "lucide-react";

const studentLinks = [
  { href: "/student", label: "مشاريعي", icon: FolderOpen },
  { href: "/student/profile", label: "ملفي الشخصي", icon: User },
];

const supervisorLinks = [
  { href: "/supervisor", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/supervisor/projects", label: "المشاريع", icon: FolderOpen },
  { href: "/supervisor/students", label: "طلابي", icon: Users },
];

const adminLinks = [
  { href: "/admin", label: "لوحة التحكم", icon: LayoutDashboard },
  { href: "/admin/users", label: "المستخدمون", icon: Users },
  { href: "/admin/projects", label: "المشاريع", icon: FolderOpen },
];

const roleLinks = {
  student: studentLinks,
  supervisor: supervisorLinks,
  super_admin: adminLinks,
};

const roleLabels = {
  student: "طالب",
  supervisor: "مشرف",
  super_admin: "مسؤول النظام",
};

export default function Sidebar({ user }) {
  const pathname = usePathname();
  const router = useRouter();
  const { unreadCount } = useNotificationStore();
  const links = roleLinks[user?.role] || [];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    router.push("/login");
  };

  return (
    <aside className="fixed top-0 right-0 h-full w-64 bg-blue-900 text-white flex flex-col z-40 shadow-xl">
      {/* Header */}
      <div className="p-5 border-b border-blue-800">
        <div className="flex items-center gap-3">
          <div className="bg-blue-700 rounded-full p-2">
            <GraduationCap className="w-7 h-7" />
          </div>
          <div>
            <p className="font-bold text-lg leading-tight">مشاريع التخرج</p>
            <p className="text-blue-300 text-sm">{roleLabels[user?.role]}</p>
          </div>
        </div>
      </div>

      {/* User info */}
      <div className="px-5 py-4 border-b border-blue-800">
        <p className="font-semibold text-base">{user?.name}</p>
        <p className="text-blue-300 text-sm truncate">{user?.email}</p>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {links.map(({ href, label, icon: Icon }) => {
          const isActive = pathname === href || pathname.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-4 py-3 rounded-xl text-lg font-medium transition ${
                isActive
                  ? "bg-white text-blue-900"
                  : "hover:bg-blue-800 text-blue-100"
              }`}
            >
              <Icon className="w-6 h-6 flex-shrink-0" />
              {label}
            </Link>
          );
        })}

        {/* Notifications */}
        <Link
          href={`/${user?.role === "super_admin" ? "admin" : user?.role}/notifications`}
          className={`flex items-center gap-3 px-4 py-3 rounded-xl text-lg font-medium transition hover:bg-blue-800 text-blue-100`}
        >
          <div className="relative">
            <Bell className="w-6 h-6" />
            {unreadCount > 0 && (
              <span className="absolute -top-2 -left-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </div>
          الإشعارات
        </Link>
      </nav>

      {/* Logout */}
      <div className="p-4 border-t border-blue-800">
        <button
          onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-lg font-medium text-red-300 hover:bg-red-900/30 hover:text-red-200 transition"
        >
          <LogOut className="w-6 h-6" />
          تسجيل الخروج
        </button>
      </div>
    </aside>
  );
}
