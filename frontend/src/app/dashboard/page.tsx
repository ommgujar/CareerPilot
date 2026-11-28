"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuthStore } from "@/lib/store";
import { resumeApi, skillsApi, careerApi, learningApi, interviewApi } from "@/lib/api";
import { useDropzone } from "react-dropzone";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import {
  Upload, Target, TrendingUp, BookOpen, Mic,
  ArrowRight, Sparkles, CheckCircle, Loader2, FileText,
  BarChart3, MessageSquare, Zap
} from "lucide-react";
import { getInitials, getScoreColor } from "@/lib/utils";

const quickActions = [
  { label: "Analyze Skills", href: "/dashboard/skills", icon: Target, color: "from-purple-500 to-pink-500", desc: "Find your skill gaps" },
  { label: "Career Path", href: "/dashboard/career", icon: TrendingUp, color: "from-orange-500 to-red-500", desc: "Get your roadmap" },
  { label: "Start Learning", href: "/dashboard/learning", icon: BookOpen, color: "from-green-500 to-emerald-500", desc: "Curated resources" },
  { label: "Mock Interview", href: "/dashboard/interview", icon: Mic, color: "from-blue-500 to-cyan-500", desc: "Practice & improve" },
  { label: "Job Market", href: "/dashboard/market", icon: BarChart3, color: "from-indigo-500 to-purple-500", desc: "Market insights" },
  { label: "AI Mentor", href: "/dashboard/mentor", icon: MessageSquare, color: "from-pink-500 to-rose-500", desc: "Chat anytime" },
];

export default function DashboardPage() {
  const { user } = useAuthStore();
  const [uploading, setUploading] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);
  const [stats, setStats] = useState({ assessments: 0, plans: 0, paths: 0, sessions: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [assessRes, plansRes, pathsRes, sessionsRes, profileRes] = await Promise.allSettled([
          skillsApi.listAssessments(),
          careerApi.listPlans(),
          learningApi.listPaths(),
          interviewApi.listSessions(),
          resumeApi.getProfile(),
        ]);
        setStats({
          assessments: assessRes.status === "fulfilled" ? assessRes.value.data.length : 0,
          plans: plansRes.status === "fulfilled" ? plansRes.value.data.length : 0,
          paths: pathsRes.status === "fulfilled" ? pathsRes.value.data.length : 0,
          sessions: sessionsRes.status === "fulfilled" ? sessionsRes.value.data.length : 0,
        });
        setHasProfile(profileRes.status === "fulfilled");
      } finally {
        setLoading(false);
      }
    };
    loadStats();
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { "application/pdf": [".pdf"], "application/vnd.openxmlformats-officedocument.wordprocessingml.document": [".docx"], "text/plain": [".txt"] },
    maxFiles: 1,
    onDrop: async ([file]) => {
      if (!file) return;
      setUploading(true);
      try {
        await resumeApi.upload(file);
        toast.success("Resume parsed successfully! 🎉");
        setHasProfile(true);
      } catch (err: any) {
        toast.error(err?.response?.data?.detail || "Upload failed");
      } finally {
        setUploading(false);
      }
    },
  });

  const hour = new Date().getHours();
  const greeting = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black text-gray-900">
            {greeting}, {user?.full_name?.split(" ")[0]} 👋
          </h1>
          <p className="text-gray-500 mt-1">
            {user?.target_role
              ? `Working towards: ${user.target_role}`
              : "Let's start your career journey. Upload your resume below!"}
          </p>
        </div>
        <div className="hidden md:flex items-center gap-2 bg-gradient-to-r from-brand-600 to-accent-600 px-4 py-2 rounded-xl text-white text-sm font-semibold">
          <Sparkles className="w-4 h-4" />
          Powered by Gemini AI
        </div>
      </motion.div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: "Skill Analyses", value: stats.assessments, icon: Target },
          { label: "Career Plans", value: stats.plans, icon: TrendingUp },
          { label: "Learning Paths", value: stats.paths, icon: BookOpen },
          { label: "Interview Sessions", value: stats.sessions, icon: Mic },
        ].map((s, i) => (
          <motion.div key={s.label}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
            className="card p-5"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-brand-100 flex items-center justify-center">
                <s.icon className="w-5 h-5 text-brand-600" />
              </div>
              <div>
                <div className="text-2xl font-black text-gray-900">{s.value}</div>
                <div className="text-xs text-gray-500">{s.label}</div>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Resume Upload */}
      {!hasProfile && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="card p-8 border-2 border-dashed border-brand-200 bg-brand-50/50"
        >
          <div className="text-center mb-6">
            <FileText className="w-12 h-12 text-brand-500 mx-auto mb-3" />
            <h2 className="text-xl font-bold text-gray-900">Start with Your Resume</h2>
            <p className="text-gray-500">Upload your resume and our AI will extract your skills, experience, and build your profile automatically.</p>
          </div>
          <div {...getRootProps()} className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-200 ${isDragActive ? "border-brand-500 bg-brand-100" : "border-gray-300 hover:border-brand-400 hover:bg-brand-50"}`}>
            <input {...getInputProps()} />
            {uploading ? (
              <div className="flex flex-col items-center gap-3">
                <Loader2 className="w-10 h-10 text-brand-600 animate-spin" />
                <p className="text-brand-600 font-semibold">Parsing your resume with AI...</p>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-3">
                <Upload className="w-10 h-10 text-brand-400" />
                <div>
                  <p className="text-gray-700 font-semibold">Drop your resume here, or click to browse</p>
                  <p className="text-gray-400 text-sm mt-1">PDF, DOCX, TXT — max 10MB</p>
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {hasProfile && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-4 flex items-center gap-3">
          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-green-800 font-semibold">Resume profile loaded!</p>
            <p className="text-green-600 text-sm">Your skills and experience have been extracted. You can now run analyses.</p>
          </div>
          <Link href="/dashboard/skills" className="btn-primary text-sm py-2">
            Analyze Skills →
          </Link>
        </div>
      )}

      {/* Quick Actions */}
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
          <Zap className="w-5 h-5 text-brand-600" /> Quick Actions
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {quickActions.map((action, i) => (
            <motion.div key={action.href}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 + i * 0.08 }}
            >
              <Link href={action.href}
                className="card p-5 flex items-center gap-4 group hover:-translate-y-1 transition-all duration-200 block"
              >
                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${action.color} flex items-center justify-center shadow-md flex-shrink-0`}>
                  <action.icon className="w-6 h-6 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold text-gray-900 text-sm">{action.label}</div>
                  <div className="text-xs text-gray-500">{action.desc}</div>
                </div>
                <ArrowRight className="w-4 h-4 text-gray-400 group-hover:text-brand-600 transition-colors flex-shrink-0" />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
