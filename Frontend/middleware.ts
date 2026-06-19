import { NextRequest, NextResponse } from "next/server";

/**
 * Next.js Middleware for Route Protection
 *
 * Intercepts all requests before they reach components
 * Enforces authentication and role-based route access
 *
 * Protected Routes:
 * - Admin: /dashboard, /students/*, /tasks/*, /assignments/*, /projects/*,
 *          /project-reviews, /reports, /settings, /profile, /admin
 * - Student: /student-dashboard, /my-tasks, /student-projects,
 *            /submit-task, /task-details
 *
 * Public Routes:
 * - /login, /register, /student-login, /student-register
 */

export const middleware = (request: NextRequest) => {
  const pathname = request.nextUrl.pathname;

  // Get token and user from cookies (set by client on login)
  const token = request.cookies.get("token")?.value;
  const userCookie = request.cookies.get("user")?.value;

  let user = null;
  if (userCookie) {
    try {
      user = JSON.parse(decodeURIComponent(userCookie));
    } catch {
      // Invalid JSON, treat as no user
    }
  }

  const userRole = user?.role;

  // Public routes (no auth required)
  // FIX C-4: Added /student-register so logged-in users are redirected away
  const publicRoutes = ["/login", "/register", "/student-login", "/student-register"];
  if (publicRoutes.includes(pathname)) {
    // If user is already logged in, redirect to appropriate dashboard
    if (token && userRole) {
      if (userRole === "admin") {
        return NextResponse.redirect(new URL("/dashboard", request.url));
      } else if (userRole === "student") {
        return NextResponse.redirect(new URL("/student-dashboard", request.url));
      }
    }
    return NextResponse.next();
  }

  // Root path (/) - redirect based on auth state
  if (pathname === "/") {
    if (!token || !userRole) {
      return NextResponse.redirect(new URL("/login", request.url));
    }
    if (userRole === "admin") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    } else if (userRole === "student") {
      return NextResponse.redirect(new URL("/student-dashboard", request.url));
    }
  }

  // Admin routes
  // FIX M-8: Added /profile and /admin to admin route protection
  const adminRoutes = [
    "/dashboard",
    "/students",
    "/tasks",
    "/assignments",
    "/projects",
    "/project-reviews",
    "/reports",
    "/settings",
    "/profile",
    "/admin",
  ];

  const isAdminRoute = adminRoutes.some((route) => pathname.startsWith(route));

  if (isAdminRoute) {
    // Not authenticated
    if (!token || !userRole) {
      return NextResponse.redirect(new URL("/login", request.url));
    }

    // Student trying to access admin route
    if (userRole !== "admin") {
      return NextResponse.redirect(new URL("/student-dashboard", request.url));
    }

    return NextResponse.next();
  }

  // Student routes
  // FIX M-9: Added /submit-task and /task-details to student route protection
  const studentRoutes = [
    "/student-dashboard",
    "/my-tasks",
    "/student-projects",
    "/submit-task",
    "/task-details",
  ];
  const isStudentRoute = studentRoutes.some((route) => pathname.startsWith(route));

  if (isStudentRoute) {
    // Not authenticated
    if (!token || !userRole) {
      return NextResponse.redirect(new URL("/student-login", request.url));
    }

    // Admin trying to access student route
    if (userRole !== "student") {
      return NextResponse.redirect(new URL("/dashboard", request.url));
    }

    return NextResponse.next();
  }

  // Allow other routes (static assets, API proxies, etc.)
  return NextResponse.next();
};

// Configure which routes to run middleware on
export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|public).*)",
  ],
};

export default middleware;
