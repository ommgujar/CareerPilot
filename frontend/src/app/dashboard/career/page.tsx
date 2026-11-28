"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { TrendingUp, Loader2, CheckCircle, Circle, ArrowRight, Zap } from "lucide-react";
import { careerApi } from "@/lib/api";

export default function CareerPage() {
  const [targetRole, setTargetRole] = useState("");
  const [interests, setInterests] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);

  const handleGenerate = async () => {
    setLoading(true);
    setResult(null);
    try {
      const res = await careerApi.generatePath({
        target_role: targetRole || undefined,
        interests: interests ? interests.split(",").map(s => s.trim()) : undefined,
      });
      setResult(res.data);
      toast.success("Career path generated!");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
          <TrendingUp className="w-8 h-8 text-brand-600" /> Career Path Generator
        </h1>
        <p className="text-gray-500 mt-1">Get a personalized roadmap with milestones and timelines to your dream role.</p>
      </div>

      <div className="card p-8">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Target Role <span className="text-gray-400 font-normal">(leave blank to let AI suggest)</span>
            </label>
            <input value={targetRole} onChange={(e) => setTargetRole(e.target.value)}
              placeholder="e.g. Senior Data Scientist, Product Manager..."
              className="input-field" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Interests / Preferences</label>
            <input value={interests} onChange={(e) => setInterests(e.target.value)}
              placeholder="e.g. AI, remote work, startups, fintech (comma-separated)"
              className="input-field" />
          </div>
          <button onClick={handleGenerate} disabled={loading}
            className="btn-primary flex items-center gap-2 disabled:opacity-50">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
            {loading ? "Generating with AI..." : "Generate My Career Path"}
          </button>
        </div>
      </div>

      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Overview */}
          <div className="card p-8 bg-gradient-to-br from-brand-50 to-purple-50 border-brand-200">
            <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-black text-gray-900">{result.recommended_role}</h2>
                <p className="text-gray-500 mt-1">Your recommended career target</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <div className="bg-white px-4 py-2 rounded-xl border text-center">
                  <div className="font-black text-brand-700">{result.timeline_months} months</div>
                  <div className="text-xs text-gray-500">Timeline</div>
                </div>
                <div className="bg-white px-4 py-2 rounded-xl border text-center">
                  <div className="font-black text-green-700">{result.salary_range}</div>
                  <div className="text-xs text-gray-500">Salary Range</div>
                </div>
                <div className="bg-white px-4 py-2 rounded-xl border text-center">
                  <div className="font-black text-purple-700">{result.demand_level}</div>
                  <div className="text-xs text-gray-500">Market Demand</div>
                </div>
              </div>
            </div>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">{result.ai_reasoning}</p>
          </div>

          {/* Milestones */}
          <div className="card p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-6">📍 Your Roadmap</h3>
            <div className="relative">
              <div className="absolute left-6 top-0 bottom-0 w-0.5 bg-gray-200" />
              <div className="space-y-6">
                {result.milestones?.map((m: any, i: number) => (
                  <div key={i} className="flex gap-5 relative">
                    <div className="flex-shrink-0 w-12 h-12 rounded-full bg-gradient-to-br from-brand-600 to-accent-500 text-white font-black text-sm flex items-center justify-center shadow-md z-10">
                      {m.month}m
                    </div>
                    <div className="flex-1 bg-gray-50 rounded-2xl p-5 border border-gray-100">
                      <h4 className="font-bold text-gray-900">{m.title}</h4>
                      <p className="text-gray-600 text-sm mt-1">{m.description}</p>
                      {m.skills_to_acquire?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-3">
                          {m.skills_to_acquire.map((s: string) => (
                            <span key={s} className="text-xs bg-brand-100 text-brand-700 px-2.5 py-1 rounded-full font-medium">{s}</span>
                          ))}
                        </div>
                      )}
                      {m.certifications?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {m.certifications.map((c: string) => (
                            <span key={c} className="text-xs bg-yellow-100 text-yellow-700 px-2.5 py-1 rounded-full font-medium">🏆 {c}</span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Alternative Paths */}
          {result.alternative_paths?.length > 0 && (
            <div className="card p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">🔀 Alternative Career Paths</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {result.alternative_paths.map((p: any, i: number) => (
                  <div key={i} className="border border-gray-200 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-bold text-gray-900">{p.role}</span>
                      <span className="text-xs text-gray-500">{p.timeline_months} months</span>
                    </div>
                    <div className="text-sm text-green-700 font-semibold mb-2">{p.salary_range}</div>
                    <p className="text-xs text-gray-500">{p.reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
