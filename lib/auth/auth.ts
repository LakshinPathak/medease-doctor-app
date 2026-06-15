import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { connectDB } from "@/lib/db/connection";
import User from "@/lib/db/models/user";
import { authConfig } from "@/lib/auth/auth.config";

/**
 * Full auth configuration with Credentials provider.
 * This file imports Mongoose and runs ONLY in the Node.js runtime
 * (API routes, server components). The middleware uses auth.config.ts instead.
 */
export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: "credentials",
      credentials: {
        username: { label: "Username", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.username || !credentials?.password) {
          throw new Error("Username and password are required");
        }

        await connectDB();

        const user = await User.findOne({
          username: credentials.username as string,
        });

        if (!user) {
          throw new Error("Invalid username or password");
        }

        const isValid = await user.comparePassword(
          credentials.password as string
        );

        if (!isValid) {
          throw new Error("Invalid username or password");
        }

        // Determine role
        let role = "patient";
        if (user.isAdmin) role = "admin";
        else if (user.isDoctor) role = "doctor";

        return {
          id: user._id.toString(),
          name: user.username,
          email: user.email,
          role,
          drType: user.Dr_type || "",
        };
      },
    }),
  ],
});
