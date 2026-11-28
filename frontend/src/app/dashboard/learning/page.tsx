"use client";
import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { BookOpen, Loader2, ExternalLink, Clock, Star, Zap, Play } from "lucide-react";
import { learningApi } from "@/lib/api";
import { cn } from "@/lib/utils";

const popularSkills = [
  "Python", "Machine Learning", "React", "Node.js", "Docker", "Kubernetes",
  "SQL", "Data Analysis", "System Design", "TypeScript", "AWS", "FastAPI",
];

const levels = ["beginner", "intermediate", "advanced"];
const typeColors: Record<string, string> = {
  course: "bg-blue-100 text-blue-800",
  video: "bg-red-100 text-red-800",
  article: "bg-green-100 text-green-800",
  book: "bg-yellow-100 text-yellow-800",
  project: "bg-purple-100 text-purple-800",
  practice: "bg-orange-100 text-orange-800",
};

export default function LearningPage() {
  const [skill, setSkill] = useState("");
  const [level, setLevel] = useState("beginner");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [savedPaths, setSavedPaths] = useState<any[]>([]);

  useEffect(() => {
    learningApi.listPaths().then(r => setSavedPaths(r.data)).catch(() => {});
  }, []);

  const handleGenerate = async () => {
    if (!skill.trim()) { toast.error("Enter a skill"); return; }
    setLoading(true);
    setResult(null);
    try {
      const res = await learningApi.generatePath(skill, level);
      setResult(res.data);
      setSavedPaths(prev => [{ id: res.data.path_id, skill_name: skill, total_hours: res.data.total_hours, progress_percent: 0, resources_count: res.data.resources?.length }, ...prev]);
      toast.success("Learning path generated!");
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
          <BookOpen className="w-8 h-8 text-brand-600" /> Learning Pathways
        </h1>
        <p className="text-gray-500 mt-1">Curated resources for every skill — courses, videos, books, and projects.</p>
      </div>

      <div className="card p-8">
        <div className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Skill to Learn</label>
            <input value={skill} onChange={(e) => setSkill(e.target.value)}
              placeholder="e.g. Python, Machine Learning, React..."
              className="input-field" />
            <div className="flex flex-wrap gap-2 mt-3">
              {popularSkills.map((s) => (
                <button key={s} onClick={() => setSkill(s)}
                  className={cn("text-xs px-3 py-1.5 rounded-full border font-medium transition-all",
                    skill === s ? "bg-brand-600 text-white border-brand-600" : "bg-white text-gray-600 border-gray-200 hover:border-brand-400"
                  )}>
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Your Current Level</label>
            <div className="flex gap-3">
              {levels.map((l) => (
                <button key={l} onClick={() => setLevel(l)}
                  className={cn("flex-1 py-2.5 rounded-xl font-semibold text-sm capitalize border-2 transition-all",
                    level === l ? "bg-brand-600 text-white border-brand-600" : "bg-white text-gray-600 border-gray-200 hover:border-brand-400"
                  )}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          <button onClick={handleGenerate} disabled={loading || !skill.trim()}
            className="btn-primary flex items-center gap-2 disabled:opacity-50">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
            {loading ? "Curating resources..." : "Generate Learning Path"}
          </button>
        </div>
      </div>

      {/* Results */}
      {result && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">📚 {result.skill} — Learning Path</h2>
              <div className="flex items-center gap-2 text-gray-500 text-sm">
                <Clock className="w-4 h-4" />
                {result.total_hours}h total
              </div>
            </div>

            {/* Learning sequence */}
            <div className="bg-brand-50 rounded-xl p-4 mb-6">
              <h3 className="font-bold text-brand-900 mb-3">📋 Recommended Sequence</h3>
              <ol className="space-y-2">
                {result.sequence?.map((step: string, i: number) => (
                  <li key={i} className="flex items-start gap-3 text-sm text-brand-800">
                    <span className="font-black text-brand-600 flex-shrink-0">{i + 1}.</span>
                    {step}
                  </li>
                ))}
              </ol>
            </div>

            {/* Resources */}
            <h3 className="font-bold text-gray-900 mb-4">🎓 Resources</h3>
            <div className="space-y-4">
              {result.resources?.map((r: any, i: number) => (
                <div key={i} className="border border-gray-100 rounded-xl p-4 hover:border-brand-300 transition-colors">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        <span className={cn("text-xs px-2 py-0.5 rounded-full font-semibold", typeColors[r.type] || "bg-gray-100 text-gray-700")}>
                          {r.type}
                        </span>
                        <span className="text-xs text-gray-400">{r.platform}</span>
                        {r.is_free && <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-semibold">FREE</span>}
                        {r.rating && (
                          <span className="flex items-center gap-1 text-xs text-yellow-600">
                            <Star className="w-3 h-3 fill-yellow-400" /> {r.rating}
                          </span>
                        )}
                      </div>
                      <h4 className="font-semibold text-gray-900">{r.title}</h4>
                      <div className="flex items-center gap-2 mt-1 text-xs text-gray-400">
                        <Clock className="w-3 h-3" /> {r.duration_hours}h
                        <span className="capitalize">· {r.difficulty}</span>
                      </div>
                    </div>
                    <a href={r.url} target="_blank" rel="noopener noreferrer"
                      className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 flex-shrink-0">
                      <Play className="w-3 h-3" /> Start
                    </a>
                  </div>
                </div>
              ))}
            </div>

            {/* Practice projects */}
            {result.projects?.length > 0 && (
              <div className="mt-6">
                <h3 className="font-bold text-gray-900 mb-3">🛠️ Practice Projects</h3>
                <div className="space-y-2">
                  {result.projects.map((p: string, i: number) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-purple-50 rounded-xl">
                      <span className="text-purple-600 font-black flex-shrink-0">{i + 1}</span>
                      <span className="text-purple-900 text-sm">{p}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </motion.div>
      )}

      {/* Saved Paths */}
      {savedPaths.length > 0 && (
        <div className="card p-6">
          <h3 className="text-xl font-bold text-gray-900 mb-4">📂 Your Learning Paths</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {savedPaths.map((p) => (
              <div key={p.id} className="border border-gray-100 rounded-xl p-4">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <div className="font-bold text-gray-900">{p.skill_name}</div>
                    <div className="text-xs text-gray-400">{p.resources_count} resources · {p.total_hours}h</div>
                  </div>
                  <span className="text-sm font-bold text-brand-600">{p.progress_percent}%</span>
                </div>
                <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-brand-500 to-accent-500 rounded-full transition-all"
                    style={{ width: `${p.progress_percent}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
