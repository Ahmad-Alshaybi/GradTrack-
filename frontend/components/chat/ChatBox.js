"use client";
import { useEffect, useRef, useState } from "react";
import { getMessages, sendMessage } from "@/lib/api";
import { createChatSocket } from "@/lib/ws";
import { Send, MessageCircle } from "lucide-react";

export default function ChatBox({ projectId }) {
  const [messages, setMessages] = useState([]);
  const [newMsg, setNewMsg] = useState("");
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const bottomRef = useRef(null);
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const currentUser = typeof window !== "undefined"
    ? JSON.parse(localStorage.getItem("user") || "null")
    : null;

  useEffect(() => {
    getMessages(projectId).then((res) => {
      setMessages(res.data);
      setLoading(false);
    });

    if (!token) return;
    const ws = createChatSocket(projectId, token, (data) => {
      if (data.type === "new_message") {
        setMessages((prev) => [...prev, data.data]);
      }
    });
    return () => ws.close();
  }, [projectId]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    if (!newMsg.trim() || sending) return;
    setSending(true);
    try {
      const res = await sendMessage(projectId, newMsg.trim());
      setMessages((prev) => [...prev, res.data]);
      setNewMsg("");
    } catch {}
    setSending(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const formatTime = (iso) => {
    if (!iso) return "";
    return new Date(iso).toLocaleTimeString("ar-SA", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-100 flex flex-col h-[500px]">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-slate-100">
        <MessageCircle className="w-6 h-6 text-blue-600" />
        <h3 className="font-bold text-lg text-slate-700">محادثة المشروع</h3>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {loading ? (
          <div className="text-center text-slate-400 py-8">جاري التحميل...</div>
        ) : messages.length === 0 ? (
          <div className="text-center text-slate-400 py-8">لا توجد رسائل بعد. ابدأ المحادثة!</div>
        ) : (
          messages.map((msg) => {
            const isMine = msg.sender?.id === currentUser?.id;
            return (
              <div
                key={msg.id}
                className={`flex flex-col ${isMine ? "items-end" : "items-start"}`}
              >
                {!isMine && (
                  <span className="text-xs text-slate-500 mb-1 font-medium">
                    {msg.sender?.name} — {msg.sender?.role === "supervisor" ? "المشرف" : "الطالب"}
                  </span>
                )}
                <div
                  className={`max-w-xs lg:max-w-md px-4 py-3 text-base ${
                    isMine ? "bubble-sent" : "bubble-received"
                  }`}
                >
                  {msg.body}
                </div>
                <span className="text-xs text-slate-400 mt-1">{formatTime(msg.created_at)}</span>
              </div>
            );
          })
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-slate-100">
        <div className="flex gap-2">
          <textarea
            value={newMsg}
            onChange={(e) => setNewMsg(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="اكتب رسالتك هنا... (Enter للإرسال)"
            rows={1}
            className="flex-1 border-2 border-slate-200 rounded-xl px-4 py-3 text-base resize-none focus:outline-none focus:border-blue-500 transition"
          />
          <button
            onClick={handleSend}
            disabled={!newMsg.trim() || sending}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-5 py-3 rounded-xl transition flex items-center gap-2 font-medium"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
