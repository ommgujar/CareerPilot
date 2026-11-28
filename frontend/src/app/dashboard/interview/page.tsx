"use client";
import { useState } from "react";
import toast from "react-hot-toast";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, Loader2, Zap, ChevronRight, CheckCircle2, AlertTriangle, Star } from "lucide-react";
import { interviewApi } from "@/lib/api";
import { cn, getScoreBg } from "@/lib/utils";

const interviewTypes = [
  { value: "technical", label: "Technical", desc: "Coding, system design, algorithms" },
  { value: "behavioral", label: "Behavioral", desc: "Soft skills, STAR method, culture" },
  { value: "hr", label: "HR Round", desc: "Background, motivation, expectations" },
];

export default function InterviewPage() {
  const [role, setRole] = useState("");
  const [type, setType] = useState("technical");
  const [numQ, setNumQ] = useState(5);
  const [loading, setLoading] = useState(false);
  const [session, setSession] = useState<any>(null);
  const [currentQ, setCurrentQ] = useState(0);
  const [answer, setAnswer] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedbacks, setFeedbacks] = useState<Record<number, any>>({});

  const handleStart = async () => {
    if (!role.trim()) { toast.error("Enter a target role"); return; }
    setLoading(true);
    try {
      const res = await interviewApi.startSession({ target_role: role, interview_type: type, num_questions: numQ });
      setSession(res.data);
      setCurrentQ(0);
      setFeedbacks({});
      toast.success("Interview session started! Good luck 🎯");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Failed to start session");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitAnswer = async () => {
    if (!answer.trim()) { toast.error("Please type your answer"); return; }
    const q = session.questions[currentQ];
    setSubmitting(true);
    try {
      const res = await interviewApi.submitAnswer({
        session_id: session.session_id,
        question_id: q.id,
        answer,
      });
      setFeedbacks(prev => ({ ...prev, [currentQ]: res.data }));
      toast.success("Answer submitted! Check your feedback.");
    } catch (err: any) {
      toast.error(err?.response?.data?.detail || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  const avgScore = Object.values(feedbacks).length
    ? Math.round(Object.values(feedbacks).reduce((s: any, f: any) => s + f.score, 0) / Object.values(feedbacks).length)
    : null;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-gray-900 flex items-center gap-3">
          <Mic className="w-8 h-8 text-brand-600" /> AI Interview Coach
        </h1>
        <p className="text-gray-500 mt-1">Practice with AI-generated questions and get instant, detailed feedback.</p>
      </div>

      {!session ? (
        <div className="card p-8">
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Target Role *</label>
              <input value={role} onChange={(e) => setRole(e.target.value)}
                placeholder="e.g. Backend Engineer, Data Analyst..."
                className="input-field" />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-3">Interview Type</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {interviewTypes.map((t) => (
                  <button key={t.value} onClick={() => setType(t.value)}
                    className={cn("p-4 rounded-xl border-2 text-left transition-all",
                      type === t.value ? "border-brand-600 bg-brand-50" : "border-gray-200 hover:border-brand-300"
                    )}>
                    <div className="font-bold text-gray-900">{t.label}</div>
                    <div className="text-xs text-gray-500 mt-1">{t.desc}</div>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">Number of Questions: {numQ}</label>
              <input type="range" min={3} max={10} value={numQ} onChange={(e) => setNumQ(Number(e.target.value))}
                className="w-full accent-brand-600" />
              <div className="flex justify-between text-xs text-gray-400 mt-1"><span>3</span><span>10</span></div>
            </div>

            <button onClick={handleStart} disabled={loading || !role.trim()}
              className="btn-primary flex items-center gap-2 disabled:opacity-50">
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Zap className="w-5 h-5" />}
              {loading ? "Generating questions..." : "Start Interview"}
            </button>
          </div>
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-6">
          {/* Progress */}
          <div className="card p-5">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-gray-600">
                Question {currentQ + 1} of {session.questions.length}
              </span>
              {avgScore !== null && (
                <span className={cn("px-3 py-1 rounded-full font-bold text-sm", getScoreBg(avgScore))}>
                  Avg Score: {avgScore}%
                </span>
              )}
            </div>
            <div className="flex gap-1.5">
              {session.questions.map((_: any, i: number) => (
                <div key={i}
                  className={cn("h-2 flex-1 rounded-full transition-all",
                    i === currentQ ? "bg-brand-500" : feedbacks[i] ? "bg-green-400" : "bg-gray-200"
                  )} />
              ))}
            </div>
          </div>

          {/* Question */}
          <div className="card p-8">
            <div className="flex items-center gap-2 mb-4">
              <span className="bg-brand-100 text-brand-700 text-xs font-bold px-3 py-1 rounded-full capitalize">
                {session.questions[currentQ]?.difficulty}
              </span>
              <span className="text-gray-400 text-sm capitalize">{session.questions[currentQ]?.type}</span>
            </div>
            <h2 className="text-xl font-bold text-gray-900 mb-6">{session.questions[currentQ]?.question}</h2>

            {session.questions[currentQ]?.hints?.length > 0 && !feedbacks[currentQ] && (
              <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
                <p className="text-xs font-bold text-blue-700 mb-2">💡 Hints:</p>
                <ul className="space-y-1">
                  {session.questions[currentQ].hints.map((h: string, i: number) => (
                    <li key={i} className="text-sm text-blue-800">• {h}</li>
                  ))}
                </ul>
              </div>
            )}

            {!feedbacks[currentQ] ? (
              <div className="space-y-4">
                <textarea value={answer} onChange={(e) => setAnswer(e.target.value)}
                  placeholder="Type your answer here... Be thorough and structured."
                  rows={8} className="input-field resize-none" />
                <div className="flex gap-3">
                  <button onClick={handleSubmitAnswer} disabled={submitting || !answer.trim()}
                    className="btn-primary flex items-center gap-2 disabled:opacity-50">
                    {submitting ? <Loader2 className="w-5 h-5 animate-spin" /> : <CheckCircle2 className="w-5 h-5" />}
                    {submitting ? "Evaluating..." : "Submit Answer"}
                  </button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Feedback */}
                <div className={cn("p-5 rounded-xl border-2", getScoreBg(feedbacks[currentQ].score).replace("text-", "border-").split(" ")[0])}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-gray-900">Your Score</span>
                    <span className={cn("text-2xl font-black", getScoreBg(feedbacks[currentQ].score).split(" ")[1])}>
                      {feedbacks[currentQ].score}/100
                    </span>
                  </div>
                  <p className="text-gray-700 text-sm">{feedbacks[currentQ].detailed_feedback}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-green-50 rounded-xl p-4">
                    <h4 className="font-bold text-green-900 mb-2 flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4" /> Strengths
                    </h4>
                    <ul className="space-y-1">
                      {feedbacks[currentQ].strengths?.map((s: string, i: number) => (
                        <li key={i} className="text-sm text-green-800">✓ {s}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-orange-50 rounded-xl p-4">
                    <h4 className="font-bold text-orange-900 mb-2 flex items-center gap-2">
                      <AlertTriangle className="w-4 h-4" /> Improvements
                    </h4>
                    <ul className="space-y-1">
                      {feedbacks[currentQ].improvements?.map((s: string, i: number) => (
                        <li key={i} className="text-sm text-orange-800">→ {s}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="flex gap-3">
                  {currentQ < session.questions.length - 1 ? (
                    <button onClick={() => { setCurrentQ(c => c + 1); setAnswer(""); }}
                      className="btn-primary flex items-center gap-2">
                      Next Question <ChevronRight className="w-5 h-5" />
                    </button>
                  ) : (
                    <div className="w-full text-center p-6 bg-gradient-to-br from-brand-50 to-purple-50 rounded-2xl border border-brand-200">
                      <Star className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
                      <h3 className="text-2xl font-black text-gray-900">Interview Complete! 🎉</h3>
                      <p className="text-gray-600 mt-2">Your average score: <strong className="text-brand-700">{avgScore}%</strong></p>
                      <button onClick={() => { setSession(null); setAnswer(""); setFeedbacks({}); }}
                        className="btn-primary mt-4">Start New Session</button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Question navigator */}
          <div className="card p-5">
            <p className="text-sm font-semibold text-gray-600 mb-3">Jump to Question:</p>
            <div className="flex gap-2 flex-wrap">
              {session.questions.map((_: any, i: number) => (
                <button key={i} onClick={() => { setCurrentQ(i); setAnswer(""); }}
                  className={cn("w-9 h-9 rounded-xl font-bold text-sm transition-all",
                    i === currentQ ? "bg-brand-600 text-white" : feedbacks[i] ? "bg-green-400 text-white" : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  )}>
                  {i + 1}
                </button>
              ))}
            </div>
          </div>
        </motion.div>
      )}
    </div>
  );
}
