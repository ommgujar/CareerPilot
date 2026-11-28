"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuthStore } from "@/lib/store";
import { getInitials, cn } from "@/lib/utils";
import {
  LayoutDashboard, Target, TrendingUp, BookOpen,
  Mic, MessageSquare, BarChart3, LogOut, Sparkles, Menu, X
} from "lucide-react";
import { useState } from "react";

const navItems = [
  { label: "Dashboard",   href: "/dashboard",           icon: LayoutDashboard },
  { label: "Skill Gap",   href: "/dashboard/skills",    icon: Target },
  { label: "Career Path", href: "/dashboard/career",    icon: TrendingUp },
  { label: "Learning",    href: "/dashboard/learning",  icon: BookOpen },
  { label: "Interview",   href: "/dashboard/interview", icon: Mic },
  { label: "Job Market",  href: "/dashboard/market",    icon: BarChart3 },
  { label: "AI Mentor",   href: "/dashboard/mentor",    icon: MessageSquare },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuthStore();
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* Mobile toggle */}
      <button onClick={() => setOpen(!open)}
        className="md:hidden fixed top-4 left-4 z-50 bg-brand-600 text-white p-2 rounded-xl shadow-lg">
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>

      {/* Overlay */}
      {open && <div className="md:hidden fixed inset-0 bg-black/50 z-30" onClick={() => setOpen(false)} />}

      <aside className={cn(
        "fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-100 z-40 flex flex-col shadow-xl",
        "transition-transform duration-300 md:translate-x-0",
        open ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Logo */}
        <div className="p-6 border-b border-gray-100">
          <Link href="/dashboard" className="flex items-center gap-2.5">
            <div className="w-9 h-9 bg-gradient-to-br from-brand-600 to-accent-500 rounded-xl flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-black gradient-text">CareerPilot</span>
          </Link>
          <p className="text-xs text-gray-400 mt-1 ml-11">Career AI Platform</p>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} onClick={() => setOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200",
                  isActive
                    ? "bg-gradient-to-r from-brand-600 to-accent-600 text-white shadow-md shadow-brand-500/25"
                    : "text-gray-600 hover:bg-gray-100 hover:text-brand-700"
                )}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* User & Logout */}
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 mb-3">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
              {user ? getInitials(user.full_name) : "?"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-gray-900 text-sm truncate">{user?.full_name}</p>
              <p className="text-xs text-gray-500 truncate">{user?.target_role || "No target role set"}</p>
            </div>
          </div>
          <button onClick={logout}
            className="flex items-center gap-2 w-full px-4 py-2.5 text-red-500 hover:bg-red-50 rounded-xl text-sm font-medium transition-colors">
            <LogOut className="w-4 h-4" />
            Sign Out
          </button>
        </div>
      </aside>
    </>
  );
}
