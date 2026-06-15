"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { AppLogo } from "@/components/layout/app-logo";
import { CheckCircle2, CalendarDays, Star, BarChart3 } from "lucide-react";

const SPECIALIZATIONS = ["Cardiologist","Dermatologist","ENT","General_physician","Neurologist","Orthopedic","Pediatrician","Psychiatrist","Eye Specialist"];

const PERKS = [
  { icon: CalendarDays, text: "Set your own schedule & availability" },
  { icon: CheckCircle2, text: "Manage appointments & prescriptions digitally" },
  { icon: Star,         text: "Build trust through patient reviews & ratings" },
  { icon: BarChart3,    text: "Access analytics on your practice performance" },
];

export default function DoctorRegisterPage() {
  const [formData, setFormData] = useState({ username: "", email: "", password: "", specialization: "" });
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.username || !formData.email || !formData.password || !formData.specialization) { toast.error("All fields are required"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/auth/doctor-register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ d_name: formData.username, d_email: formData.email, d_pass: formData.password, d_type: formData.specialization }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Doctor registration successful!");
        const result = await signIn("credentials", { username: formData.username, password: formData.password, redirect: false });
        if (!result?.error) { router.push("/doctor"); router.refresh(); }
      } else { toast.error(data.message || "Registration failed"); }
    } catch { toast.error("An unexpected error occurred"); }
    finally { setLoading(false); }
  };

  return (
    <div className="flex min-h-[calc(100vh-4rem)]">

      {/* ── Dark brand panel (left) ── */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden" style={{ background: "#0A0F0E" }}>
        <div aria-hidden className="pointer-events-none absolute inset-0 opacity-[0.04]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`, backgroundSize: "200px 200px" }} />
        <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(ellipse 80% 70% at 75% 50%, rgba(13,148,136,0.25), transparent)" }} />
        <div className="absolute inset-0 opacity-[0.1]">
          <Image src="/hero-medical-team.png" alt="" fill className="object-cover object-center" />
        </div>
        <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-[#0A0F0E]/60 via-transparent to-transparent" />

        <div className="relative z-10 flex flex-col justify-center px-12 xl:px-16">
          <div className="mb-10"><AppLogo /></div>
          <h2 className="text-4xl font-bold text-white leading-tight" style={{ textWrap: "balance" }}>
            Join as a<br />Healthcare Provider.
          </h2>
          <p className="mt-4 text-white/50 leading-relaxed max-w-sm text-base">
            Create your doctor profile, manage your schedule, and grow your practice through our platform.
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
            <span className="relative flex h-1.5 w-1.5 flex-shrink-0">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary" />
            </span>
            <span className="text-xs text-white/35">Joining 500+ specialists on MedEase</span>
          </div>
        </div>
      </div>

      {/* ── Form side (right) ── */}
      <div className="flex flex-1 flex-col justify-between px-6 py-10 sm:px-12 bg-background">
        <div className="lg:hidden"><AppLogo /></div>

        <div className="mx-auto w-full max-w-md">
          <h1 className="text-3xl font-bold text-foreground tracking-tight">Doctor Registration.</h1>
          <p className="mt-2 text-sm text-muted-foreground">Create your doctor account to manage appointments.</p>

          <form onSubmit={handleSubmit} className="mt-8 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="doc-username" className="text-sm font-medium">Full Name</Label>
              <Input id="doc-username" placeholder="Dr. John Smith" value={formData.username} onChange={(e) => setFormData({ ...formData, username: e.target.value })} required className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-email" className="text-sm font-medium">Email</Label>
              <Input id="doc-email" type="email" placeholder="doctor@email.com" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} required className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="doc-password" className="text-sm font-medium">Password</Label>
              <Input id="doc-password" type="password" placeholder="Create a secure password" value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} required className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-medium">Specialization</Label>
              <Select value={formData.specialization} onValueChange={(v) => setFormData({ ...formData, specialization: v ?? "" })}>
                <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder="Select your specialization" /></SelectTrigger>
                <SelectContent>
                  {SPECIALIZATIONS.map((s) => <SelectItem key={s} value={s}>{s.replace("_", " ")}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" className="btn-premium w-full h-11 rounded-xl text-base font-semibold mt-1" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
                  Registering…
                </span>
              ) : "Register as Doctor"}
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
