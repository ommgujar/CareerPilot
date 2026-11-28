"use client";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Brain, Target, BookOpen, TrendingUp, Mic, MessageSquare,
  ArrowRight, CheckCircle, Sparkles, Zap, Star, Users
} from "lucide-react";

const features = [
  { icon: Brain, title: "AI Resume Parser", desc: "Upload your resume and get instant structured insights, skill extraction, and profile building.", color: "from-blue-500 to-cyan-500" },
  { icon: Target, title: "Skill Gap Analysis", desc: "Compare your current skills against any job role with a detailed readiness score and gap report.", color: "from-purple-500 to-pink-500" },
  { icon: TrendingUp, title: "Career Path Generator", desc: "Get a personalized roadmap with milestones, timelines, and alternative career paths.", color: "from-orange-500 to-red-500" },
  { icon: BookOpen, title: "Learning Pathways", desc: "Curated courses, books, and projects for every skill gap — free and paid, all levels.", color: "from-green-500 to-emerald-500" },
  { icon: Mic, title: "Interview Coach", desc: "Practice with AI-generated questions and get instant, detailed feedback on your answers.", color: "from-indigo-500 to-purple-500" },
  { icon: MessageSquare, title: "AI Career Mentor", desc: "Chat with your personal AI mentor anytime — career advice, job tips, motivation, and more.", color: "from-pink-500 to-rose-500" },
];

const stats = [
  { label: "Career Paths", value: "500+", icon: TrendingUp },
  { label: "Skills Analyzed", value: "10,000+", icon: Zap },
  { label: "Learning Resources", value: "50,000+", icon: BookOpen },
  { label: "Success Stories", value: "1,200+", icon: Star },
];

const testimonials = [
  { name: "Priya Sharma", role: "Software Engineer @ Google", text: "CareerPilot identified my exact skill gaps and I landed my dream job in 8 months!", avatar: "PS" },
  { name: "Rahul Verma", role: "Data Scientist @ Flipkart", text: "The career path generator gave me a crystal-clear roadmap. Absolutely life-changing.", avatar: "RV" },
  { name: "Ananya Singh", role: "Product Manager @ Swiggy", text: "The AI mentor helped me prep for PM interviews in just 3 weeks. Got the offer!", avatar: "AS" },
];

export default function LandingPage() {
  return (
    <main className="min-h-screen bg-white overflow-x-hidden">
      {/* Nav */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-brand-600 to-accent-500 rounded-lg flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold gradient-text">CareerPilot</span>
            </div>
            <div className="flex items-center gap-4">
              <Link href="/login" className="text-gray-600 hover:text-brand-700 font-medium transition-colors">
                Login
              </Link>
              <Link href="/register" className="btn-primary text-sm py-2 px-5">
                Get Started Free
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero-gradient pt-24 pb-32 px-4 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          {[...Array(20)].map((_, i) => (
            <div key={i}
              className="absolute rounded-full bg-white"
              style={{
                width: Math.random() * 300 + 50,
                height: Math.random() * 300 + 50,
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                opacity: Math.random() * 0.3,
                transform: "translate(-50%, -50%)",
              }}
            />
          ))}
        </div>

        <div className="max-w-5xl mx-auto text-center relative z-10">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7 }}>
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur border border-white/20 rounded-full px-4 py-2 mb-8">
              <Sparkles className="w-4 h-4 text-yellow-300" />
              <span className="text-sm text-white/90 font-medium">Powered by Google Gemini AI</span>
            </div>

            <h1 className="text-5xl md:text-7xl font-black text-white mb-6 leading-tight">
              Your AI-Powered
              <br />
              <span className="text-yellow-300">Career Navigator</span>
            </h1>

            <p className="text-xl text-blue-100 mb-10 max-w-3xl mx-auto leading-relaxed">
              Bridge the gap between where you are and where you want to be.
              CareerPilot analyzes your skills, identifies gaps, and creates a personalized
              roadmap to your dream career — all powered by cutting-edge AI.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/register" className="flex items-center gap-2 bg-white text-brand-700 font-bold px-8 py-4 rounded-2xl text-lg hover:bg-blue-50 transition-all shadow-2xl hover:scale-105">
                Start Your Journey <ArrowRight className="w-5 h-5" />
              </Link>
              <Link href="/login" className="flex items-center gap-2 bg-white/10 backdrop-blur border-2 border-white/30 text-white font-bold px-8 py-4 rounded-2xl text-lg hover:bg-white/20 transition-all">
                Already a member? Login
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Stats */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
          {stats.map((s, i) => (
            <motion.div key={s.label}
              initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }} viewport={{ once: true }}
              className="text-center"
            >
              <div className="text-4xl font-black gradient-text mb-1">{s.value}</div>
              <div className="text-gray-500 font-medium">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mb-4">
              Everything You Need to <span className="gradient-text">Succeed</span>
            </h2>
            <p className="text-xl text-gray-500 max-w-2xl mx-auto">
              A complete AI-powered career platform built specifically for the modern job seeker.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((f, i) => (
              <motion.div key={f.title}
                initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }} viewport={{ once: true }}
                className="card p-8 group hover:-translate-y-1 transition-transform duration-300"
              >
                <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${f.color} flex items-center justify-center mb-5 shadow-lg`}>
                  <f.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{f.title}</h3>
                <p className="text-gray-500 leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-24 bg-gradient-to-br from-brand-50 to-purple-50 px-4">
        <div className="max-w-5xl mx-auto text-center">
          <h2 className="text-4xl font-black text-gray-900 mb-16">
            From Resume to <span className="gradient-text">Dream Job</span> in 4 Steps
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              { step: "1", title: "Upload Resume", desc: "AI parses your resume and builds your skill profile instantly" },
              { step: "2", title: "Analyze Gaps", desc: "Identify exactly what skills you need for your target role" },
              { step: "3", title: "Get Roadmap", desc: "Receive a personalized career path with milestones and timelines" },
              { step: "4", title: "Learn & Apply", desc: "Follow curated resources, practice interviews, and land the job" },
            ].map((s, i) => (
              <div key={s.step} className="flex flex-col items-center">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-brand-600 to-accent-500 text-white font-black text-xl flex items-center justify-center mb-4 shadow-lg">
                  {s.step}
                </div>
                <h3 className="font-bold text-gray-900 mb-2">{s.title}</h3>
                <p className="text-gray-500 text-sm">{s.desc}</p>
                {i < 3 && <div className="hidden md:block absolute mt-7 ml-28 w-20 h-0.5 bg-brand-200" />}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-black text-center text-gray-900 mb-16">
            Real People, Real <span className="gradient-text">Success Stories</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {testimonials.map((t, i) => (
              <motion.div key={t.name}
                initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.15 }} viewport={{ once: true }}
                className="card p-8"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />)}
                </div>
                <p className="text-gray-700 mb-6 leading-relaxed italic">"{t.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm">
                    {t.avatar}
                  </div>
                  <div>
                    <div className="font-bold text-gray-900 text-sm">{t.name}</div>
                    <div className="text-gray-500 text-xs">{t.role}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 hero-gradient px-4">
        <div className="max-w-3xl mx-auto text-center">
          <Sparkles className="w-12 h-12 text-yellow-300 mx-auto mb-6" />
          <h2 className="text-4xl md:text-5xl font-black text-white mb-6">
            Start Your Career Journey Today
          </h2>
          <p className="text-blue-100 text-xl mb-10">
            Free to get started. No credit card required.
          </p>
          <Link href="/register" className="inline-flex items-center gap-3 bg-white text-brand-700 font-black px-10 py-5 rounded-2xl text-xl hover:bg-blue-50 transition-all shadow-2xl hover:scale-105">
            Get Started for Free <ArrowRight className="w-6 h-6" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 py-12 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-400" />
            <span className="text-white font-bold">CareerPilot</span>
            <span className="text-gray-600">— AI Career Platform</span>
          </div>
          <p className="text-sm">Built with ❤️ by Om Shrikrushna Gujar · CareerPilot Team</p>
          <p className="text-sm">© 2025 CareerPilot. All rights reserved.</p>
        </div>
      </footer>
    </main>
  );
}
