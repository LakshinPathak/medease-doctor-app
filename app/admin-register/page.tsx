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
import { Users, BarChart3, ShieldCheck, Settings2 } from "lucide-react";

const PERKS = [
  { icon: Users,      text: "Full user & doctor management" },
  { icon: BarChart3,  text: "Platform-wide analytics dashboard" },
  { icon: ShieldCheck,text: "Revenue tracking & booking insights" },
  { icon: Settings2,  text: "Notification & content management" },
];

export default function AdminRegisterPage() {
  const [formData, setFormData] = useState({ username: "", email: "", password: "", securityKey: "" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username || !formData.email || !formData.password || !formData.securityKey) { toast.error("All fields are required"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/admin-register", {
        method: "POST",
        headers: { "Content-Type": "application/json", authorization: formData.securityKey },
        body: JSON.stringify({ username: formData.username, email: formData.email, password: formData.password }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Admin account created!");
        const result = await signIn("credentials", { username: formData.username, password: formData.password, redirect: false });
        if (!result?.error) { router.push("/admin"); router.refresh(); }
      } else { toast.error(data.message || "Admin creation failed"); }
    } catch { toast.error("An unexpected error occurred"); }
    finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">

      {/* ── Dark brand panel (left) ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden" style={{ background: "#0A0F0E" }}>
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.04]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "200px 200px" }} />
        <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 70% at 75% 50%, rgba(13,148,136,0.22), transparent)" }} />
        <div className="absolute inset-0 opacity-[0.08]">
          <Image src="/medical-3d.png" alt="" fill className="object-cover object-center" />
        </div>
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0A0F0E]/60 via-transparent to-transparent" />

        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-16">
          <div className="mb-10"><AppLogo /></div>
          <h2 className="text-4xl font-bold text-white leading-tight" style={{ textWrap: "balance" }}>
            Admin Control<br />Panel Access.
          </h2>
          <p className="mt-4 text-white/50 leading-relaxed max-w-sm text-base">
            Secure admin registration requires a valid security key. Manage users, monitor analytics, and oversee platform operations.
          </p>
          <div className="mt-10 space-y-4">
            {PERKS.map((p) => (
              <div key={p.text} className="flex items-center gap-3.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 border border-primary/20 flex-shrink-0">
                  <p.icon className="h-4 w-4 text-primary" />
                </div>
                <span className="text-sm text-white/70">{p.text}</span>
              </div>
            ))}
          </div>
          <div className="mt-12 flex items-center gap-2.5">
            <ShieldCheck className="h-3.5 w-3.5 text-primary/50 flex-shrink-0" />
            <span className="text-xs text-white/35">Security key required for admin access</span>
          </div>
        </div>
      </div>

      {/* ── Form side (right) ── */}
      <div className="flex flex-1 flex-col justify-between px-6 py-10 sm:px-12 bg-background">
        <div className="lg:hidden"><AppLogo /></div>

        <div className="mx-auto w-full max-w-md">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Admin Access.</h1>
          <p className="mt-2 text-sm text-muted-foreground">Create your admin account with security key authorization.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="admin-username" className="text-sm font-medium">Username</Label>
              <Input id="admin-username" placeholder="Admin username" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} required className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-email" className="text-sm font-medium">Email</Label>
              <Input id="admin-email" type="email" placeholder="admin@email.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-password" className="text-sm font-medium">Password</Label>
              <Input id="admin-password" type="password" placeholder="Create a secure password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="admin-key" className="text-sm font-medium flex items-center gap-1.5">
                Security Key
                <span className="text-xs text-muted-foreground font-normal">(required)</span>
              </Label>
              <Input id="admin-key" type="password" placeholder="Enter admin security key" value={formData.securityKey} onChange={(e) => setFormData({ ...formData, securityKey: e.target.value })} required className="h-11 rounded-xl" />
            </div>
            <Button type="submit" className="btn-premium w-full h-11 rounded-xl text-base font-semibold mt-1" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Creating…
                </span>
              ) : "Create Admin Account"}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-muted-foreground">
              Already registered?{" "}
              <Link href="/login" className="font-semibold text-primary hover:text-primary/80 transition-colors">Sign in →</Link>
            </p>
          </div>
        </div>

        <p className="text-xs text-muted-foreground text-center lg:text-left">&copy; {new Date().getFullYear()} MedEase. All rights reserved.</p>
      </div>
    </div>
  );
}
