import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

/**
 * Edge-compatible middleware.
 * Imports ONLY from auth.config.ts (no Mongoose, no bcrypt).
 * All route protection logic lives in authConfig.callbacks.authorized.
 */
export default NextAuth(authConfig).auth;

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|images|favicon.ico).*)",
  ],
};
