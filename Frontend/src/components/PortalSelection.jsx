import Link from "next/link";
import { ArrowRight, GraduationCap, ShieldCheck, Sparkles, UserPlus } from "lucide-react";

/**
 * PortalSelection Component
 *
 * Displays two portal cards for Admin and Student access.
 * Admin card offers Login and Register links.
 * Student card offers only a Login link.
 * Uses responsive Tailwind CSS utilities for modern SaaS look.
 */
export default function PortalSelection() {
  return (
    <div className="auth-3d-shell relative min-h-screen overflow-hidden px-4 py-10 text-white">
      <div className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-6xl items-center">
        <div className="grid w-full gap-8 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
          <section className="relative z-10">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-teal-300/20 bg-white/[0.06] px-3 py-1 text-xs font-bold uppercase text-teal-100">
              <Sparkles size={14} />
              FleetFlow Portal
            </div>
            <h1 className="max-w-xl text-4xl font-semibold leading-tight text-white sm:text-5xl">
              Transportation Management System
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-6 text-slate-300 sm:text-base">
              Secure operations, assignments, reviews, and student workflows in one polished workspace.
            </p>
            <div className="mt-8 grid max-w-md grid-cols-3 gap-3">
              {["Live Tasks", "Reviews", "Student Hub"].map((item) => (
                <div key={item} className="rounded-lg border border-white/10 bg-white/[0.06] px-3 py-4 text-center shadow-2xl">
                  <div className="text-xs font-semibold text-slate-300">{item}</div>
                </div>
              ))}
            </div>
          </section>

          <section className="grid gap-5 md:grid-cols-2">
            <PortalCard
              icon={ShieldCheck}
              title="Admin Portal"
              tone="teal"
              description="Manage transportation tasks, students, submissions, and department reviews."
            >
            <Link
              href="/login"
                  className="auth-button-3d inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-500 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-teal-300"
            >
                  Login <ArrowRight size={16} />
            </Link>
            <Link
              href="/register"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/12 bg-white/[0.06] px-4 py-3 text-sm font-bold text-white hover:border-amber-300/40 hover:bg-white/[0.1]"
            >
                  <UserPlus size={16} /> Register
            </Link>
            </PortalCard>

            <PortalCard
              icon={GraduationCap}
              title="Student Portal"
              tone="amber"
              description="View assigned work, submit progress, and keep milestones moving."
              right
            >
          <Link
            href="/student-login"
                className="auth-button-3d inline-flex w-full items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 py-3 text-sm font-bold text-slate-950 hover:bg-amber-300"
          >
                Login <ArrowRight size={16} />
          </Link>
            </PortalCard>
          </section>
        </div>
      </div>
    </div>
  );
}

function PortalCard({ icon: Icon, title, description, children, tone, right = false }) {
  const toneClass = tone === "amber" ? "bg-amber-300 text-amber-950" : "bg-teal-300 text-teal-950";

  return (
    <div className={`auth-card-3d ${right ? "auth-panel-3d-right" : "auth-panel-3d"} relative overflow-hidden rounded-lg border border-white/12 bg-slate-950/72 p-6 backdrop-blur-2xl`}>
      <div className="absolute right-5 top-5 h-16 w-16 rounded-lg border border-white/10 bg-white/[0.04] shadow-2xl" />
      <div className={`relative z-10 mb-8 grid h-14 w-14 place-items-center rounded-lg ${toneClass}`}>
        <Icon size={24} />
      </div>
      <h2 className="relative z-10 text-2xl font-semibold text-white">{title}</h2>
      <p className="relative z-10 mt-3 min-h-[4.5rem] text-sm leading-6 text-slate-300">{description}</p>
      <div className="relative z-10 mt-8 flex flex-col gap-3">{children}</div>
      <div className="auth-cube absolute -bottom-5 right-8 h-16 w-16 rounded-lg border border-white/12 bg-white/[0.07]" />
    </div>
  );
}
