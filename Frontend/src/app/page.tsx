"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import PortalSelection from "../components/PortalSelection";

/**
 * Root Page Component
 *
 * Shows a landing portal selection when the user is not authenticated.
 * Redirects authenticated users to their respective dashboards.
 */
export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth() as unknown as { user: { role: string } | null; loading: boolean };

  useEffect(() => {
    if (loading) return; // wait for auth check
    if (!user) return; // stay on landing page for unauthenticated users
    // Redirect based on role
    if (user.role === "student") {
      router.replace("/student-dashboard");
    } else if (user.role === "admin") {
      router.replace("/dashboard");
    } else {
      router.replace("/login");
    }
  }, [user, loading, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0B0D17] flex items-center justify-center text-white">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-cyan-400 font-semibold tracking-wider animate-pulse">
            Loading Secure Portal...
          </p>
        </div>
      </div>
    );
  }

  // Show landing page when no user is logged in
  return <PortalSelection />;
}
