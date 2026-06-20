"use client";
import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");
    if (!user) {
      router.replace("/login");
      return;
    }
    if (user.role === "student") router.replace("/student");
    else if (user.role === "supervisor") router.replace("/supervisor");
    else if (user.role === "super_admin") router.replace("/admin");
    else router.replace("/login");
  }, [router]);

  return (
    <div className="flex items-center justify-center min-h-screen">
      <div className="text-center">
        <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-600 border-t-transparent mx-auto mb-4" />
        <p className="text-xl text-slate-600">جاري التحميل...</p>
      </div>
    </div>
  );
}
