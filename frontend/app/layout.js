import "./globals.css";
import { Toaster } from "react-hot-toast";

export const metadata = {
  title: "نظام إدارة مشاريع التخرج",
  description: "نظام متكامل لمتابعة مشاريع التخرج",
  icons: { icon: "/favicon.ico" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link
          href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-arabic bg-slate-100 min-h-screen">
        {children}
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 4000,
            style: {
              fontFamily: "Cairo, sans-serif",
              fontSize: "1.1rem",
              direction: "rtl",
              padding: "14px 20px",
              borderRadius: "12px",
            },
          }}
        />
      </body>
    </html>
  );
}
