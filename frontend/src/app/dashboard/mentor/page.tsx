"use client";
import { useState, useRef, useEffect } from "react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { MessageSquare, Send, Loader2, Sparkles, User } from "lucide-react";
import { marketApi } from "@/lib/api";
import { useAuthStore } from "@/lib/store";
import { getInitials } from "@/lib/utils";

interface Message {
  id: number;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

const starters = [
  "How do I transition from frontend to full-stack development?",
  "What skills should I prioritize for data science in 2025?",
  "How do I negotiate salary for my first tech job?",
  "What's the difference between ML Engineer and Data Scientist?",
  "How to build a strong portfolio for a software engineer?",
  "Should I do an MBA or learn technical skills?",
];

export default function MentorPage() {
  const { user } = useAuthStore();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 0,
      role: "assistant",
      content: `Hi ${user?.full_name?.split(" ")[0] || "there"}! 👋 I'm your AI Career Mentor powered by Google Gemini. I'm here to help you with career guidance, job tips, skill building, and professional growth.\n\nWhat's on your mind today?`,
      timestamp: new Date(),
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async (text: string) => {
    if (!text.trim() || loading) return;

    const userMsg: Message = { id: Date.now(), role: "user", content: text, timestamp: new Date() };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const res = await marketApi.mentorChat(text, {
        current_role: user?.current_role,
        target_role: user?.target_role,
        experience_years: user?.experience_years,
      });
      const aiMsg: Message = {
        id: Date.now() + 1,
        role: "assistant",
        content: res.data.response,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err: any) {
      toast.error("Mentor response failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-10rem)]">
      <div className="mb-6">
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
          <MessageSquare className="w-8 h-8 text-brand-600" /> AI Career Mentor
        </h1>
        <p className="text-gray-500 mt-1">Your personal AI mentor available 24/7 for career guidance.</p>
      </div>

      {/* Suggested starters */}
      {messages.length <= 1 && (
        <div className="mb-4">
          <p className="text-sm text-gray-500 mb-2 font-medium">💡 Ask me anything, or try:</p>
          <div className="flex flex-wrap gap-2">
            {starters.map((s) => (
              <button key={s} onClick={() => sendMessage(s)}
                className="text-xs bg-brand-50 text-brand-700 border border-brand-200 hover:bg-brand-100 px-3 py-1.5 rounded-full font-medium transition-all">
                {s}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Chat area */}
      <div className="flex-1 overflow-y-auto space-y-4 mb-4 pr-2">
        <AnimatePresence>
          {messages.map((msg) => (
            <motion.div key={msg.id}
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
              className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              {msg.role === "assistant" && (
                <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-600 to-accent-500 flex items-center justify-center flex-shrink-0 shadow-md">
                  <Sparkles className="w-5 h-5 text-white" />
                </div>
              )}
              <div className={`max-w-[75%] rounded-2xl px-5 py-4 shadow-sm ${
                msg.role === "user"
                  ? "bg-gradient-to-br from-brand-600 to-accent-600 text-white rounded-br-sm"
                  : "bg-white border border-gray-100 text-gray-800 rounded-bl-sm"
              }`}>
                <p className="text-sm leading-relaxed whitespace-pre-line">{msg.content}</p>
                <p className={`text-xs mt-2 ${msg.role === "user" ? "text-blue-200" : "text-gray-400"}`}>
                  {msg.timestamp.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </p>
              </div>
              {msg.role === "user" && (
                <div className="w-9 h-9 rounded-full bg-gray-200 flex items-center justify-center flex-shrink-0 font-bold text-gray-700 text-sm">
                  {user ? getInitials(user.full_name) : <User className="w-4 h-4" />}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {loading && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-3 items-center">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-600 to-accent-500 flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-sm px-5 py-4">
              <div className="flex gap-1">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          </motion.div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-3 flex gap-3 items-end">
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(input); } }}
          placeholder="Ask your career mentor anything... (Enter to send, Shift+Enter for new line)"
          rows={2}
          className="flex-1 resize-none outline-none text-gray-900 placeholder:text-gray-400 text-sm py-1"
        />
        <button onClick={() => sendMessage(input)} disabled={loading || !input.trim()}
          className="btn-primary p-3 rounded-xl disabled:opacity-50 flex-shrink-0">
          {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
        </button>
      </div>
    </div>
  );
}
