"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  BarChart3,
  Bell,
  BookOpenCheck,
  ChevronLeft,
  ClipboardList,
  FolderKanban,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  PieChart,
  Search,
  Settings,
  Sparkles,
  UserCircle,
} from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import { AmbientBackground, NotificationButton, StatusPill, TopbarSearch } from "./ui/PremiumUI";

const navItems = [
  { name: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { name: "Students", href: "/students/list", icon: GraduationCap },
  { name: "Tasks", href: "/tasks/list", icon: ClipboardList },
  { name: "Assignments", href: "/assignments/list", icon: BookOpenCheck },
  { name: "Projects", href: "/projects", icon: FolderKanban },
  { name: "Reviews", href: "/project-reviews", icon: PieChart },
  { name: "Reports", href: "/reports", icon: BarChart3 },
  { name: "Settings", href: "/settings", icon: Settings },
];

function getTitle(pathname) {
  if (pathname === "/dashboard") return "Command Center";
  if (pathname.includes("/students")) return "Student Management";
  if (pathname.includes("/tasks")) return "Task Operations";
  if (pathname.includes("/assignments")) return "Assignments";
  if (pathname.includes("/projects")) return "Project Portfolio";
  if (pathname.includes("/project-reviews")) return "Project Reviews";
  if (pathname.includes("/reports")) return "Analytics";
  if (pathname.includes("/settings")) return "Settings";
  return "Admin Portal";
}

export default function AdminLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/login");
      } else if (user.role && user.role !== "admin") {
        router.push("/student-dashboard");
      }
    }
  }, [user, loading, router]);

  const breadcrumbs = useMemo(() => {
    const parts = pathname.split("/").filter(Boolean);
    return ["Admin", ...parts.map((part) => part.replace(/-/g, " "))];
  }, [pathname]);

  if (loading || !user) {
    return (
      <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
        <AmbientBackground dark />
        <div className="relative z-10 flex min-h-screen items-center justify-center">
          <div className="dark-glass-panel flex flex-col items-center gap-4 rounded-3xl p-8">
            <div className="h-11 w-11 animate-spin rounded-full border-4 border-cyan-300 border-t-transparent" />
            <p className="text-sm font-semibold text-cyan-100">Loading secure workspace...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      <AmbientBackground dark />
      <div className="relative z-10 flex min-h-screen">
        <motion.aside
          animate={{ width: collapsed ? 88 : 280 }}
          transition={{ duration: 0.28, ease: "easeOut" }}
          className="sticky top-0 hidden h-screen shrink-0 border-r border-white/10 bg-white/[0.05] p-4 shadow-[18px_0_70px_rgba(0,0,0,0.22)] backdrop-blur-2xl lg:flex lg:flex-col"
        >
          <div className="mb-6 flex items-center justify-between gap-3">
            <Link href="/dashboard" className="flex min-w-0 items-center gap-3">
              <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-white text-slate-950 shadow-lg shadow-cyan-400/10">
                <Sparkles size={19} />
              </div>
              <AnimatePresence initial={false}>
                {!collapsed && (
                  <motion.div initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} className="min-w-0">
                    <div className="truncate text-base font-semibold tracking-tight text-white">FleetFlow</div>
                    <div className="text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">Enterprise TMS</div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Link>
            <button
              type="button"
              aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
              onClick={() => setCollapsed((value) => !value)}
              className="grid h-9 w-9 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-400 hover:text-white"
            >
              <ChevronLeft className={collapsed ? "rotate-180" : ""} size={17} />
            </button>
          </div>

          <nav className="space-y-1.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                pathname === item.href ||
                pathname.startsWith(item.href.replace("/list", "")) ||
                (item.href === "/dashboard" && pathname === "/dashboard");
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  title={collapsed ? item.name : undefined}
                  className={`group relative flex items-center gap-3 rounded-2xl px-3 py-3 text-sm font-semibold ${
                    active
                      ? "bg-white text-slate-950 shadow-lg shadow-cyan-400/12"
                      : "text-slate-400 hover:bg-white/[0.08] hover:text-white"
                  }`}
                >
                  <Icon size={19} className="shrink-0" />
                  <AnimatePresence initial={false}>
                    {!collapsed && (
                      <motion.span initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="truncate">
                        {item.name}
                      </motion.span>
                    )}
                  </AnimatePresence>
                  {active && <motion.span layoutId="admin-active-dot" className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-400" />}
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto rounded-3xl border border-white/10 bg-white/[0.04] p-3">
            <div className="flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-2xl bg-gradient-to-br from-cyan-400 to-violet-500 text-sm font-bold text-white">
                {user.name?.charAt(0) || "A"}
              </div>
              {!collapsed && (
                <div className="min-w-0">
                  <div className="truncate text-sm font-semibold text-white">{user.name}</div>
                  <div className="text-xs text-slate-500">Administrator</div>
                </div>
              )}
            </div>
            {!collapsed && (
              <button
                type="button"
                onClick={logout}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-white px-3 py-2.5 text-xs font-bold text-slate-950 hover:bg-slate-100"
              >
                <LogOut size={15} />
                Logout
              </button>
            )}
          </div>
        </motion.aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="sticky top-0 z-30 border-b border-white/10 bg-slate-950/78 px-4 py-3 backdrop-blur-2xl sm:px-6 lg:px-8">
            <div className="flex items-center gap-4">
              <button type="button" className="grid h-10 w-10 place-items-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-200 lg:hidden">
                <Menu size={19} />
              </button>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1 text-xs font-semibold capitalize text-slate-500">
                  {breadcrumbs.map((crumb, index) => (
                    <React.Fragment key={`${crumb}-${index}`}>
                      <span>{crumb}</span>
                      {index < breadcrumbs.length - 1 && <span>/</span>}
                    </React.Fragment>
                  ))}
                </div>
                <h1 className="truncate text-xl font-semibold tracking-tight text-white">{getTitle(pathname)}</h1>
              </div>
              <TopbarSearch dark />
              <StatusPill dark>Synced</StatusPill>
              <NotificationButton dark />
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setProfileOpen((value) => !value)}
                  className="flex h-10 items-center gap-2 rounded-xl border border-white/10 bg-white/[0.05] px-2.5 text-slate-200 hover:bg-white/[0.08]"
                >
                  <UserCircle size={19} />
                  <span className="hidden max-w-28 truncate text-sm font-semibold sm:block text-slate-200">{user.name}</span>
                </button>
                <AnimatePresence>
                  {profileOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.98 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.98 }}
                      className="absolute right-0 mt-2 w-64 rounded-2xl border border-white/10 bg-slate-900 p-3 shadow-2xl"
                    >
                      <div className="rounded-xl bg-white/[0.04] p-3">
                        <div className="font-semibold text-white">{user.name}</div>
                        <div className="truncate text-xs text-slate-400">{user.email}</div>
                      </div>
                      <button
                        type="button"
                        onClick={logout}
                        className="mt-2 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm font-semibold text-rose-300 hover:bg-rose-400/10"
                      >
                        <LogOut size={16} />
                        Logout
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </header>

          <main className="premium-scrollbar flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">{children}</main>
        </div>
      </div>
    </div>
  );
}
