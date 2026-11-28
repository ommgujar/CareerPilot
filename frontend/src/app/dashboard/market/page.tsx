"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { motion } from "framer-motion";
import { BarChart3, Loader2, TrendingUp, Building2, MapPin, Zap } from "lucide-react";
import { marketApi } from "@/lib/api";

const popularRoles = [
  "Software Engineer", "Data Scientist", "ML Engineer", "DevOps Engineer",
  "Product Manager", "Full Stack Developer", "Cybersecurity Engineer", "Cloud Architect",
];

const demandColors: Record<string, string> = {
  "Very High": "bg-green-500",
  "High": "bg-blue-500",
  "Medium": "bg-yellow-500",
  "Low": "bg-red-400",
};

export default function MarketPage() {
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<any>(null);

  const handleFetch = async () => {
    if (!role.trim()) { toast.error("Enter a role"); return; }
    setLoading(true);
    setData(null);
    try {
      const res = await marketApi.getJobMarket(role);
      setData(res.data);
      toast.success("Market data loaded!");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to fetch data");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-brand-600" /> Job Market Intelligence
        </h1>
        <p className="text-gray-500 mt-1">Real-time salary data, demand trends, and hiring insights for any role.</p>
      </div>

      <div className="card p-8">
        <div className="flex gap-3">
          <input value={role} onChange={(e) => setRole(e.target.value)}
            placeholder="Enter a job role..." className="input-field flex-1"
            onKeyDown={(e) => e.key === "Enter" && handleFetch()} />
          <button onClick={handleFetch} disabled={loading || !role.trim()}
            className="btn-primary flex items-center gap-2 whitespace-nowrap disabled:opacity-50">
            {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
            {loading ? "Fetching..." : "Get Insights"}
          </button>
        </div>
        <div className="flex flex-wrap gap-2 mt-4">
          {popularRoles.map((r) => (
            <button key={r} onClick={() => setRole(r)}
              className="text-xs px-3 py-1.5 rounded-full border bg-white text-gray-600 border-gray-200 hover:border-brand-400 font-medium transition-all">
              {r}
            </button>
          ))}
        </div>
      </div>

      {data && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {/* Overview */}
          <div className="card p-8">
            <div className="flex items-start justify-between flex-wrap gap-4 mb-6">
              <div>
                <h2 className="text-2xl font-black text-gray-900">{data.role}</h2>
                <p className="text-gray-500 mt-1">{data.job_count_estimate} openings globally</p>
              </div>
              <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-gray-100">
                <div className={`w-3 h-3 rounded-full ${demandColors[data.demand_level] || "bg-gray-400"}`} />
                <span className="font-bold text-gray-900">{data.demand_level} Demand</span>
                <span className="text-green-600 font-semibold text-sm">{data.growth_rate}</span>
              </div>
            </div>

            {/* Salary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-green-50 rounded-2xl p-6 border border-green-100">
                <p className="text-sm text-green-700 font-semibold mb-1">🇮🇳 India Salary</p>
                <p className="text-3xl font-black text-green-800">{data.avg_salary_inr}</p>
              </div>
              <div className="bg-blue-50 rounded-2xl p-6 border border-blue-100">
                <p className="text-sm text-blue-700 font-semibold mb-1">🌍 Global (USD)</p>
                <p className="text-3xl font-black text-blue-800">{data.avg_salary_usd}</p>
              </div>
            </div>

            {/* Market insights */}
            {data.market_insights && (
              <div className="bg-brand-50 rounded-xl p-4 mb-6">
                <p className="text-brand-900 text-sm leading-relaxed">{data.market_insights}</p>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Companies */}
              <div>
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-brand-600" /> Top Hiring Companies
                </h3>
                <div className="space-y-2">
                  {data.top_hiring_companies?.map((c: string) => (
                    <div key={c} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                      <div className="w-2 h-2 rounded-full bg-brand-500 flex-shrink-0" />
                      <span className="text-sm font-medium text-gray-800">{c}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Locations */}
              <div>
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-brand-600" /> Top Locations
                </h3>
                <div className="space-y-2">
                  {data.top_locations?.map((l: string) => (
                    <div key={l} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg">
                      <div className="w-2 h-2 rounded-full bg-green-500 flex-shrink-0" />
                      <span className="text-sm font-medium text-gray-800">{l}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trending skills */}
              <div>
                <h3 className="font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-brand-600" /> Trending Skills
                </h3>
                <div className="flex flex-wrap gap-2">
                  {data.trending_skills?.map((s: string) => (
                    <span key={s} className="text-xs font-semibold px-3 py-1.5 bg-brand-100 text-brand-800 rounded-full">
                      {s}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
