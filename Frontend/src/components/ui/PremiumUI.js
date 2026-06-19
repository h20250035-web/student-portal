"use client";

import React, { useMemo } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import CountUp from "react-countup";
import {
  Activity,
  ArrowUpRight,
  Bell,
  CheckCircle2,
  ChevronRight,
  Clock3,
  Command,
  Loader2,
  Search,
  Sparkles,
} from "lucide-react";

export const fadeUp = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.45, ease: [0.22, 1, 0.36, 1] },
};

export function PageTransition({ children, className = "" }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function AmbientBackground({ dark = false }) {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className={dark ? "dark-grid-bg absolute inset-0 opacity-60" : "premium-grid-bg absolute inset-0 opacity-80"} />
      <motion.div
        className="absolute left-[8%] top-[12%] h-28 w-28 rounded-[2rem] border border-cyan-400/20 bg-cyan-300/10 blur-[1px]"
        animate={{ y: [0, -14, 0], rotate: [0, 8, 0] }}
        transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute right-[10%] top-[18%] h-36 w-36 rounded-full border border-violet-400/20 bg-violet-400/10"
        animate={{ y: [0, 16, 0], x: [0, -8, 0] }}
        transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="absolute bottom-[12%] left-[24%] h-20 w-20 rotate-45 rounded-2xl border border-emerald-300/20 bg-emerald-300/10"
        animate={{ y: [0, -10, 0], rotate: [45, 54, 45] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
    </div>
  );
}

export function SectionHeader({ eyebrow, title, description, action }) {
  return (
    <motion.div {...fadeUp} className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {eyebrow && (
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-500/15 bg-cyan-500/8 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-cyan-700">
            <Sparkles size={13} />
            {eyebrow}
          </div>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">{description}</p>}
      </div>
      {action}
    </motion.div>
  );
}

export function DarkSectionHeader({ eyebrow, title, description, action }) {
  return (
    <motion.div {...fadeUp} className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        {eyebrow && (
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-cyan-300/20 bg-cyan-300/10 px-3 py-1 text-xs font-bold uppercase tracking-[0.16em] text-cyan-200">
            <Sparkles size={13} />
            {eyebrow}
          </div>
        )}
        <h1 className="text-2xl font-semibold tracking-tight text-white sm:text-3xl">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">{description}</p>}
      </div>
      {action}
    </motion.div>
  );
}

export function PremiumCard({ children, className = "", dark = false, delay = 0 }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, delay, ease: "easeOut" }}
      whileHover={{ y: -3 }}
      className={`relative overflow-hidden rounded-2xl ${dark ? "dark-glass-panel" : "glass-panel"} ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function MetricCard({ label, value, icon: Icon = Activity, trend = "+0%", tone = "cyan", loading = false, dark = false, delay = 0 }) {
  const toneMap = {
    cyan: "from-cyan-500 to-blue-600 text-cyan-600 bg-cyan-500/10 border-cyan-500/20",
    violet: "from-violet-500 to-fuchsia-600 text-violet-600 bg-violet-500/10 border-violet-500/20",
    emerald: "from-emerald-500 to-teal-600 text-emerald-600 bg-emerald-500/10 border-emerald-500/20",
    amber: "from-amber-500 to-orange-600 text-amber-600 bg-amber-500/10 border-amber-500/20",
    rose: "from-rose-500 to-pink-600 text-rose-600 bg-rose-500/10 border-rose-500/20",
  };
  const toneClass = toneMap[tone] || toneMap.cyan;
  const numericValue = Number(value) || 0;

  return (
    <PremiumCard dark={dark} delay={delay} className="p-5">
      <div className="flex items-start justify-between gap-4">
        <div className={`grid h-11 w-11 place-items-center rounded-xl border ${toneClass.split(" ").slice(2).join(" ")}`}>
          <Icon size={20} />
        </div>
        <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs font-bold ${dark ? "bg-white/8 text-slate-200" : "bg-slate-950/5 text-slate-600"}`}>
          <ArrowUpRight size={13} />
          {trend}
        </span>
      </div>
      <div className="mt-5">
        <p className={`text-xs font-bold uppercase tracking-[0.14em] ${dark ? "text-slate-400" : "text-slate-500"}`}>{label}</p>
        <div className={`mt-2 text-3xl font-semibold tracking-tight ${dark ? "text-white" : "text-slate-950"}`}>
          {loading ? <Loader2 className="animate-spin" size={28} /> : <CountUp end={numericValue} duration={1.1} separator="," />}
        </div>
      </div>
    </PremiumCard>
  );
}

export function ProgressRing({ value = 0, size = 132, stroke = 12, dark = false }) {
  const safeValue = Math.max(0, Math.min(100, value));
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference - (safeValue / 100) * circumference;

  return (
    <div className="relative inline-grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} stroke={dark ? "rgba(255,255,255,0.1)" : "rgba(15,23,42,0.08)"} strokeWidth={stroke} fill="none" />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="url(#progressGradient)"
          strokeWidth={stroke}
          strokeLinecap="round"
          fill="none"
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dash }}
          transition={{ duration: 1.1, ease: "easeOut" }}
          strokeDasharray={circumference}
        />
        <defs>
          <linearGradient id="progressGradient" x1="0" x2="1" y1="0" y2="1">
            <stop offset="0%" stopColor="#06b6d4" />
            <stop offset="55%" stopColor="#4f46e5" />
            <stop offset="100%" stopColor="#7c3aed" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute text-center">
        <div className={`text-3xl font-semibold ${dark ? "text-white" : "text-slate-950"}`}>{safeValue}%</div>
        <div className={`text-[10px] font-bold uppercase tracking-[0.16em] ${dark ? "text-slate-400" : "text-slate-500"}`}>Complete</div>
      </div>
    </div>
  );
}

export function QuickAction({ href, label, description, icon: Icon = ChevronRight, dark = false }) {
  return (
    <Link href={href} className="group block">
      <motion.div
        whileHover={{ x: 3 }}
        className={`flex items-center gap-3 rounded-2xl border p-4 ${
          dark
            ? "border-white/10 bg-white/[0.04] text-white hover:border-cyan-300/30 hover:bg-white/[0.07]"
            : "border-slate-200 bg-white/70 text-slate-950 hover:border-cyan-400/40 hover:bg-white"
        }`}
      >
        <div className={`grid h-10 w-10 place-items-center rounded-xl ${dark ? "bg-cyan-300/10 text-cyan-200" : "bg-cyan-500/10 text-cyan-700"}`}>
          <Icon size={18} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">{label}</div>
          <div className={`truncate text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>{description}</div>
        </div>
        <ChevronRight size={16} className="opacity-45 group-hover:opacity-100" />
      </motion.div>
    </Link>
  );
}

export function ActivityFeed({ items = [], dark = false, empty = "No recent activity." }) {
  if (!items.length) {
    return <div className={`rounded-2xl border p-6 text-center text-sm ${dark ? "border-white/10 text-slate-400" : "border-slate-200 text-slate-500"}`}>{empty}</div>;
  }

  return (
    <div className="space-y-3">
      {items.map((item, index) => (
        <motion.div
          key={item.id || index}
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: index * 0.04 }}
          className={`flex gap-3 rounded-2xl border p-3 ${dark ? "border-white/8 bg-white/[0.03]" : "border-slate-200 bg-white/72"}`}
        >
          <div className={`mt-0.5 grid h-8 w-8 place-items-center rounded-full ${dark ? "bg-cyan-300/10 text-cyan-200" : "bg-cyan-500/10 text-cyan-700"}`}>
            {item.done ? <CheckCircle2 size={16} /> : <Clock3 size={16} />}
          </div>
          <div className="min-w-0 flex-1">
            <div className={`truncate text-sm font-semibold ${dark ? "text-white" : "text-slate-900"}`}>{item.title}</div>
            <div className={`mt-0.5 text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>{item.description}</div>
          </div>
          {item.badge && (
            <span className={`h-fit rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${dark ? "bg-white/8 text-slate-300" : "bg-slate-100 text-slate-600"}`}>
              {item.badge}
            </span>
          )}
        </motion.div>
      ))}
    </div>
  );
}

export function SkeletonBlock({ dark = false, className = "" }) {
  return <div className={`animate-pulse rounded-2xl ${dark ? "bg-white/7" : "bg-slate-200/80"} ${className}`} />;
}

export function TopbarSearch({ dark = false }) {
  return (
    <div className={`hidden min-w-[260px] max-w-md flex-1 items-center gap-2 rounded-2xl border px-3 py-2 lg:flex ${
      dark ? "border-white/10 bg-white/[0.04] text-slate-300" : "border-slate-200 bg-white/70 text-slate-500"
    }`}>
      <Search size={17} />
      <span className="text-sm">Search tasks, students, reports...</span>
      <span className={`ml-auto inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-bold ${dark ? "bg-white/8 text-slate-400" : "bg-slate-100 text-slate-500"}`}>
        <Command size={11} /> K
      </span>
    </div>
  );
}

export function NotificationButton({ dark = false }) {
  return (
    <button
      type="button"
      aria-label="Notifications"
      className={`relative grid h-10 w-10 place-items-center rounded-xl border ${
        dark ? "border-white/10 bg-white/[0.04] text-slate-200 hover:bg-white/[0.08]" : "border-slate-200 bg-white/70 text-slate-600 hover:bg-white"
      }`}
    >
      <Bell size={18} />
      <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-400 ring-2 ring-white/70" />
    </button>
  );
}

export function StatusPill({ children = "Operational", dark = false }) {
  return (
    <span className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-bold ${
      dark ? "border-emerald-300/20 bg-emerald-300/10 text-emerald-200" : "border-emerald-500/20 bg-emerald-500/10 text-emerald-700"
    }`}>
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
      {children}
    </span>
  );
}

export function ChartShell({ title, subtitle, children, dark = false }) {
  return (
    <PremiumCard dark={dark} className="p-5">
      <div className="mb-5 flex items-start justify-between gap-4">
        <div>
          <h3 className={`text-sm font-semibold ${dark ? "text-white" : "text-slate-950"}`}>{title}</h3>
          {subtitle && <p className={`mt-1 text-xs ${dark ? "text-slate-400" : "text-slate-500"}`}>{subtitle}</p>}
        </div>
        <StatusPill dark={dark}>Live</StatusPill>
      </div>
      {children}
    </PremiumCard>
  );
}

export function useChartData(stats = {}) {
  return useMemo(() => {
    const totalTasks = Number(stats.totalTasks || stats.assignedTasks || 0);
    const completed = Number(stats.completedTasks || 0);
    const pending = Number(stats.pendingTasks || 0);
    const assignments = Number(stats.totalAssignments || stats.assignedTasks || 0);
    return [
      { name: "Mon", tasks: Math.max(1, Math.round(totalTasks * 0.36)), completed: Math.max(0, Math.round(completed * 0.28)) },
      { name: "Tue", tasks: Math.max(1, Math.round(totalTasks * 0.52)), completed: Math.max(0, Math.round(completed * 0.44)) },
      { name: "Wed", tasks: Math.max(1, Math.round(totalTasks * 0.68)), completed: Math.max(0, Math.round(completed * 0.58)) },
      { name: "Thu", tasks: Math.max(1, Math.round(totalTasks * 0.82)), completed: Math.max(0, Math.round(completed * 0.72)) },
      { name: "Fri", tasks: Math.max(1, totalTasks), completed },
      { name: "Sat", tasks: Math.max(1, assignments), completed: Math.max(0, pending) },
    ];
  }, [stats]);
}
