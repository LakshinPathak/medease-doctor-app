"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { AppLogo } from "@/components/layout/app-logo";
import { Shield, Stethoscope, Calendar, ArrowRight } from "lucide-react";

const FEATURES = [
  { icon: Calendar,     text: "Instant appointment booking" },
  { icon: Stethoscope,  text: "500+ verified specialists" },
  { icon: Shield,       text: "Secure payments & digital records" },
];

export default function LoginPage() {
  const [formData, setFormData] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username || !formData.password) { toast.error("All fields are required"); return; }
    setLoading(true);
    try {
      const result = await signIn("credentials", {
        username: formData.username,
        password: formData.password,
        redirect: false,
      });
      if (result?.error) { toast.error("Invalid username or password"); }
      else { toast.success("Welcome back!"); router.push("/dashboard"); router.refresh(); }
    } catch { toast.error("An unexpected error occurred"); }
    finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">

      {/* ── Form side ── */}
      <div className="flex flex-1 flex-col justify-between px-6 py-10 sm:px-12 lg:px-20 xl:px-28 bg-background">
        <Link href="/"><AppLogo /></Link>

        <div className="mx-auto w-full max-w-sm">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Welcome back.</h1>
          <p className="mt-2 text-muted-foreground text-sm">Sign in to your MedEase account.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="login-username" className="text-sm font-medium">Username</Label>
              <Input
                id="login-username"
                placeholder="Enter your username"
                value={formData.username}
                onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                required
                className="h-11 rounded-xl"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="login-password" className="text-sm font-medium">Password</Label>
              <div className="relative">
                <Input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  required
                  className="h-11 rounded-xl pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  tabIndex={-1}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
                  ) : (
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  )}
                </button>
              </div>
            </div>

            <Button type="submit" className="btn-premium w-full h-11 rounded-xl text-base font-semibold" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  Signing in…
                </span>
              ) : "Sign In"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            New to MedEase?{" "}
            <Link href="/register" className="font-semibold text-primary hover:text-primary/80 transition-colors">Create an account</Link>
          </p>
        </div>

        <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} MedEase. All rights reserved.</p>
      </div>

      {/* ── Dark brand panel ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden" style={{ background: "#0A0F0E" }}>
        {/* Grain */}
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.04]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "200px 200px" }} />
        {/* Teal glow */}
        <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 70% at 25% 50%, rgba(13,148,136,0.25), transparent)" }} />
        {/* Photo */}
        <div className="absolute inset-0 opacity-[0.1]">
          <Image src="/hero-medical-team.png" alt="" fill className="object-cover object-center" />
        </div>
        {/* Dark gradient over photo bottom */}
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0A0F0E]/60 via-transparent to-transparent" />

        {/* Content */}
        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-16">
          <h2 className="text-4xl font-bold text-white leading-tight" style={{ textWrap: "balance" }}>
            Your Health,<br />Simplified.
          </h2>
          <p className="mt-4 text-white/50 leading-relaxed max-w-sm text-base">
            Book appointments with verified specialists, manage prescriptions, and take control of your health journey.
          </p>
          <div className="mt-10 space-y-4">
            {FEATURES.map((f) => (
              <div key={f.text} className="flex items-center gap-3.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 border border-primary/20 flex-shrink-0">
                  <f.icon className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm text-white/70">{f.text}</span>
              </div>
            ))}
          </div>
          <div className="mt-12 flex items-center gap-2.5">
            <ArrowRight className="h-3.5 w-3.5 text-primary/60 flex-shrink-0" />
            <span className="text-xs text-white/35">Trusted by 10,000+ patients across India</span>
          </div>
        </div>
      </div>
    </div>
  );
}
