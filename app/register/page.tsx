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
import { Search, CalendarCheck, FileText, CheckCircle2 } from "lucide-react";

const STEPS = [
  { icon: Search,        title: "Search & Select",  desc: "Find verified specialists by specialization and availability" },
  { icon: CalendarCheck, title: "Book & Pay",        desc: "Choose a slot, pay securely via Razorpay" },
  { icon: FileText,      title: "Visit & Review",    desc: "Get prescriptions digitally, rate your experience" },
];

export default function RegisterPage() {
  const [formData, setFormData] = useState({ username: "", email: "", password: "" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username || !formData.email || !formData.password) { toast.error("All fields are required"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Account created!");
        const result = await signIn("credentials", { username: formData.username, password: formData.password, redirect: false });
        if (!result?.error) { router.push("/dashboard"); router.refresh(); }
      } else { toast.error(data.message || "Registration failed"); }
    } catch { toast.error("An unexpected error occurred"); }
    finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">

      {/* ── Form side ── */}
      <div className="flex flex-1 flex-col justify-between px-6 py-10 sm:px-12 lg:px-20 xl:px-28 bg-background">
        <Link href="/"><AppLogo /></Link>

        <div className="mx-auto w-full max-w-sm">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Create your account.</h1>
          <p className="mt-2 text-sm text-muted-foreground">Join thousands of patients managing their health smarter.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="reg-username" className="text-sm font-medium">Username</Label>
              <Input id="reg-username" placeholder="Choose a username" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} required className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-email" className="text-sm font-medium">Email address</Label>
              <Input id="reg-email" type="email" placeholder="you@email.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="reg-password" className="text-sm font-medium">Password</Label>
              <Input id="reg-password" type="password" placeholder="Create a secure password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required className="h-11 rounded-xl" />
            </div>
            <Button type="submit" className="btn-premium w-full h-11 rounded-xl text-base font-semibold mt-1" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  Creating account…
                </span>
              ) : "Create Account"}
            </Button>
          </form>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-semibold text-primary hover:text-primary/80 transition-colors">Sign in</Link>
          </p>
          <p className="mt-2.5 text-center text-xs text-muted-foreground/60">
            Are you a doctor?{" "}
            <Link href="/doctor-register" className="text-muted-foreground hover:text-foreground transition-colors">Register here</Link>
          </p>
        </div>

        <p className="text-xs text-muted-foreground">&copy; {new Date().getFullYear()} MedEase. All rights reserved.</p>
      </div>

      {/* ── Dark brand panel ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden" style={{ background: "#0A0F0E" }}>
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.04]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "200px 200px" }} />
        <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 70% at 25% 50%, rgba(13,148,136,0.25), transparent)" }} />
        <div className="absolute inset-0 opacity-[0.1]">
          <Image src="/medical-booking-3d.png" alt="" fill className="object-cover object-center" />
        </div>
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0A0F0E]/60 via-transparent to-transparent" />

        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-16">
          <h2 className="text-4xl font-bold text-white leading-tight" style={{ textWrap: "balance" }}>
            Book in 3<br />Simple Steps.
          </h2>
          <p className="mt-4 text-white/50 leading-relaxed max-w-sm text-base">
            From finding a specialist to receiving your digital prescription — everything in one place.
          </p>
          <div className="mt-10 space-y-6">
            {STEPS.map((s, i) => (
              <div key={s.title} className="flex gap-4">
                <div className="relative flex-shrink-0">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 border border-primary/20">
                    <s.icon className="h-4 w-4 text-primary" />
                  </div>
                  <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#0A0F0E] border border-white/10 text-[9px] font-bold text-white/50">{i + 1}</span>
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{s.title}</h3>
                  <p className="text-xs text-white/45 mt-0.5 leading-relaxed">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-12 flex items-center gap-2">
            <CheckCircle2 className="h-3.5 w-3.5 text-primary/50 flex-shrink-0" />
            <span className="text-xs text-white/35">Free registration · No commitment</span>
          </div>
        </div>
      </div>
    </div>
  );
}
