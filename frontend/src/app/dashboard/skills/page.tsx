"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { Target, Loader2, ChevronDown, ChevronUp, Zap, AlertCircle, TrendingUp, CheckCircle2 } from "lucide-react";
import { skillsApi } from "@/lib/api";
import { getPriorityColor, getScoreBg, cn } from "@/lib/utils";

const popularRoles = [
  "Software Engineer", "Data Scientist", "ML Engineer", "Full Stack Developer",
  "DevOps Engineer", "Product Manager", "UI/UX Designer", "Cloud Architect",
  "Cybersecurity Engineer", "Blockchain Developer", "AI Research Scientist",
];

export default function SkillsPage() {
  const [targetRole, setTargetRole] = useState("");
  const [customSkills, setCustomSkills] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [expanded, setExpanded] = useState<number | null>(null);

  const handleAnalyze = async () => {
    if (!targetRole.trim()) { toast.error("Please enter a target role"); return; }
    setLoading(true);
    setResult(null);
    try {
      const skills = customSkills.trim()
        ? customSkills.split(",").map(s => s.trim()).filter(Boolean)
        : undefined;
      const res = await skillsApi.analyzeGap({ target_role: targetRole, user_skills: skills });
      setResult(res.data);
      toast.success("Skill gap analysis complete!");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Analysis failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
          <Target className="w-8 h-8 text-brand-600" /> Skill Gap Analysis
        </h1>
        <p className="text-gray-500 mt-1">Discover exactly what skills you need and your readiness score for any role.</p>
      </div>

      {/* Input Card */}
      <div className="card p-8">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Target Job Role *</label>
            <input
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Machine Learning Engineer, Full Stack Developer..."
              className="input-field"
            />
            {/* Popular roles */}
            <div className="flex flex-wrap gap-2 mt-3">
              {popularRoles.map((role) => (
                <button key={role} onClick={() => setTargetRole(role)}
                  className={cn("text-xs px-3 py-1.5 rounded-full border font-medium transition-all",
                    targetRole === role
                      ? "bg-brand-600 text-white border-brand-600"
                      : "bg-white text-gray-600 border-gray-200 hover:border-brand-400 hover:text-brand-700"
                  )}>
                  {role}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Your Skills <span className="text-gray-400 font-normal">(optional — leave blank to use resume skills)</span>
            </label>
            <textarea
              value={customSkills}
              onChange={(e) => setCustomSkills(e.target.value)}
              placeholder="Python, React, SQL, Docker... (comma-separated)"
              rows={3}
              className="input-field resize-none"
            />
          </div>

          <button onClick={handleAnalyze} disabled={loading || !targetRole.trim()}
            className="btn-primary flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
            {loading ? "Analyzing with AI..." : "Analyze My Skills"}
          </button>
        </div>
      </div>

      {/* Results */}
      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Score Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {[
              { label: "Readiness Score", value: `${result.readiness_score}%`, color: getScoreBg(result.readiness_score) },
              { label: "Skills Required", value: result.total_skills_required, color: "bg-blue-100 text-blue-800" },
              { label: "Skills You Have", value: result.skills_you_have, color: "bg-green-100 text-green-800" },
              { label: "Time to Ready", value: result.estimated_time_to_ready, color: "bg-purple-100 text-purple-800" },
            ].map((m) => (
              <div key={m.label} className="card p-5 text-center">
                <div className={`text-2xl font-black px-3 py-1 rounded-xl inline-block mb-1 ${m.color}`}>{m.value}</div>
                <div className="text-sm text-gray-500">{m.label}</div>
              </div>
            ))}
          </div>

          {/* Summary */}
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-2 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-brand-600" /> AI Analysis
            </h3>
            <p className="text-gray-700 leading-relaxed">{result.analysis_summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Strengths */}
            <div className="card p-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-600" /> Your Strengths
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.strengths?.map((s: string) => (
                  <span key={s} className="skill-badge bg-green-100 text-green-800 border-green-200">{s}</span>
                ))}
              </div>
            </div>

            {/* Quick Wins */}
            <div className="card p-6">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Zap className="w-5 h-5 text-yellow-500" /> Quick Wins ({"<"}2 weeks)
              </h3>
              <div className="flex flex-wrap gap-2">
                {result.quick_wins?.map((s: string) => (
                  <span key={s} className="skill-badge bg-yellow-100 text-yellow-800 border-yellow-200">{s}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Skill Gaps */}
          <div className="card p-6">
            <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-brand-600" /> Skill Gaps ({result.skill_gaps?.length})
            </h3>
            <div className="space-y-3">
              {result.skill_gaps?.map((gap: any, i: number) => (
                <div key={i} className="border border-gray-100 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setExpanded(expanded === i ? null : i)}
                    className="w-full flex items-center justify-between p-4 hover:bg-gray-50 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span className={cn("skill-badge", getPriorityColor(gap.priority))}>
                        {gap.priority}
                      </span>
                      <span className="font-semibold text-gray-900">{gap.skill}</span>
                      <span className="text-xs text-gray-400">{gap.gap_type === "missing" ? "Not in profile" : "Needs improvement"}</span>
                    </div>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <span className="hidden md:block">{gap.current_level || "none"} → {gap.required_level}</span>
                      {expanded === i ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </div>
                  </button>
                  {expanded === i && (
                    <div className="px-4 pb-4 bg-gray-50">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Current: <strong>{gap.current_level || "none"}</strong></span>
                        <span className="text-gray-600">Required: <strong>{gap.required_level}</strong></span>
                        <span className="text-brand-600 font-semibold">{gap.resources_count} resources available</span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
