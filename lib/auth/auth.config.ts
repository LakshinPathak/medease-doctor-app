import type { NextAuthConfig } from "next-auth";

/**
 * Edge-compatible auth configuration.
 * This file MUST NOT import any Node.js modules (mongoose, bcrypt, etc.)
 * because it runs in the Edge Runtime for middleware.
 */
export const authConfig: NextAuthConfig = {
  session: {
    strategy: "jwt",
    maxAge: 24 * 60 * 60, // 24 hours
  },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = (user as { role: string }).role;
        token.username = user.name || "";
        token.drType = (user as { drType: string }).drType;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as { role: string }).role = token.role as string;
        (session.user as { username: string }).username =
          (token.username as string) || "";
        (session.user as { drType: string }).drType =
          (token.drType as string) || "";
        (session.user as { id: string }).id = (token.sub as string) || "";
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const role = (auth?.user as { role?: string })?.role;
      const path = nextUrl.pathname;

      // Public routes — MUST be checked FIRST
      // /doctors is the public browsing page, /doctor is the protected dashboard
      // /doctor-register and /admin-register must be checked before /doctor and /admin
      const publicRoutes = ["/login", "/register", "/doctor-register", "/admin-register", "/policy", "/doctors"];
      const isPublicRoute = path === "/" || publicRoutes.some((r) => path === r || path.startsWith(r + "/"));

      if (isPublicRoute) {
        // Redirect logged-in users away from auth pages (login/register only)
        const authPages = ["/login", "/register", "/doctor-register", "/admin-register"];
        const isAuthPage = authPages.some((r) => path === r || path.startsWith(r + "/"));
        if (isLoggedIn && isAuthPage) {
          const redirectPath = role === "admin" ? "/admin" : role === "doctor" ? "/doctor" : "/dashboard";
          return Response.redirect(new URL(redirectPath, nextUrl));
        }
        return true;
      }

      // Protected routes — require auth + specific role
      // Use exact path or path+/ to avoid /doctors matching /doctor
      const protectedRoutes: Record<string, string[]> = {
        "/dashboard": ["patient"],
        "/doctor": ["doctor"],
        "/admin": ["admin"],
        "/settings": ["patient", "doctor", "admin"],
      };

      for (const [route, roles] of Object.entries(protectedRoutes)) {
        if (path === route || path.startsWith(route + "/")) {
          if (!isLoggedIn) return false;
          if (!role || !roles.includes(role)) {
            return Response.redirect(new URL("/login", nextUrl));
          }
        }
      }

      return true;
    },
  },
  providers: [], // Providers are added in auth.ts (Node.js runtime)
};
