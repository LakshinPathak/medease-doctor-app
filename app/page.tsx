"use client";

import { useRef, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import {
  Search, CalendarCheck, Bell, FileText,
  Stethoscope, ShieldCheck, ArrowRight, Check,
  Star, CheckCircle2,
  Heart, Brain, Ear, Bone, Baby, Eye, SmilePlus, Droplets,
  Activity, Clock,
} from "lucide-react";

/* ─── Fade-up wrapper ─── */
function FadeUp({
  children,
  delay = 0,
  className,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduce ? {} : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/* ─── Animated counter ─── */
function AnimatedCount({ value, suffix = "" }: { value: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!inView) return;
    const duration = 1400, step = 16;
    const inc = value / (duration / step);
    let cur = 0;
    const t = setInterval(() => {
      cur = Math.min(cur + inc, value);
      setCount(Math.round(cur));
      if (cur >= value) clearInterval(t);
    }, step);
    return () => clearInterval(t);
  }, [inView, value]);
  return <span ref={ref} className="tabular-nums">{count.toLocaleString()}{suffix}</span>;
}

/* ─── Infinite marquee ─── */
const SPECS_ROW_A = ["Cardiology", "Neurology", "Orthopedics", "Dermatology", "ENT", "Pediatrics", "Psychiatry", "Ophthalmology"];
const SPECS_ROW_B = ["Gynecology", "Urology", "Gastroenterology", "Pulmonology", "Endocrinology", "Rheumatology", "Oncology", "Nephrology"];

function Marquee({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const doubled = [...items, ...items];
  return (
    <div
      className="flex overflow-hidden"
      style={{
        WebkitMaskImage: "linear-gradient(90deg, transparent 0%, black 8%, black 92%, transparent 100%)",
        maskImage: "linear-gradient(90deg, transparent 0%, black 8%, black 92%, transparent 100%)",
      }}
    >
      <motion.div
        className="flex gap-8 whitespace-nowrap pr-8 flex-shrink-0"
        animate={{ x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }}
        transition={{ duration: 22, repeat: Infinity, ease: "linear" }}
        style={{ willChange: "transform" }}
      >
        {doubled.map((s, i) => (
          <span key={i} className="flex items-center gap-3 text-sm font-medium text-muted-foreground select-none">
            <span className="h-1.5 w-1.5 rounded-full bg-primary/50 flex-shrink-0" />
            {s}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

/* ─── Booking card (hero overlay) ─── */
function BookingCard() {
  const [sel, setSel] = useState(1);
  return (
    <div className="rounded-2xl border border-white/10 bg-[#0C1512]/90 backdrop-blur-xl shadow-2xl p-4 w-full">
      <div className="flex items-center gap-3 mb-3">
        <div className="h-9 w-9 rounded-xl bg-primary/20 flex items-center justify-center flex-shrink-0">
          <Heart className="h-4 w-4 text-primary" />
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-white leading-none truncate">Dr. Priya Sharma</p>
          <p className="text-[11px] text-white/40 mt-0.5">Cardiologist · 12 yrs exp</p>
        </div>
        <div className="ml-auto flex items-center gap-0.5 flex-shrink-0">
          {[1, 2, 3, 4, 5].map((i) => (
            <Star key={i} className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
          ))}
        </div>
      </div>
      <p className="text-[10px] text-white/35 mb-1.5">Available today</p>
      <div className="flex gap-1.5 mb-3">
        {["9:00 AM", "2:00 PM", "4:30 PM"].map((s, i) => (
          <button
            key={s}
            onClick={() => setSel(i)}
            className={cn(
              "flex-1 rounded-lg py-1.5 text-[11px] font-medium transition-all",
              i === sel ? "bg-primary text-white shadow-sm shadow-primary/30" : "bg-white/5 text-white/50 hover:bg-white/10"
            )}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-[10px] text-white/35">Consultation fee</p>
          <p className="text-sm font-bold text-white">₹500</p>
        </div>
        <div className="flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-white shadow-md shadow-primary/30">
          Book Now <ArrowRight className="h-3 w-3" />
        </div>
      </div>
    </div>
  );
}

/* ─── Static data ─── */
const SPEC_CHIPS = [
  { icon: Heart,     label: "Cardiology",  color: "text-red-400",    bg: "bg-red-500/10" },
  { icon: Brain,     label: "Neurology",   color: "text-purple-400", bg: "bg-purple-500/10" },
  { icon: Ear,       label: "ENT",         color: "text-indigo-400", bg: "bg-indigo-500/10" },
  { icon: Bone,      label: "Orthopedic",  color: "text-amber-400",  bg: "bg-amber-500/10" },
  { icon: Baby,      label: "Pediatrics",  color: "text-green-400",  bg: "bg-green-500/10" },
  { icon: Eye,       label: "Eye Care",    color: "text-blue-400",   bg: "bg-blue-500/10" },
  { icon: SmilePlus, label: "Psychiatry",  color: "text-cyan-400",   bg: "bg-cyan-500/10" },
  { icon: Droplets,  label: "Dermatology", color: "text-pink-400",   bg: "bg-pink-500/10" },
];

const NOTIFS = [
  { color: "bg-emerald-500", label: "Booking confirmed with Dr. Sharma" },
  { color: "bg-primary",     label: "Prescription is ready to view" },
  { color: "bg-amber-500",   label: "Appointment reminder for 2:00 PM" },
];

/* ═══════════════════════════════════════════════════════ */
export default function HomePage() {
  return (
    <div className="flex flex-col">

      {/* ══════ HERO ══════ */}
      <section
        className="relative overflow-hidden"
        style={{
          background: `
            radial-gradient(ellipse 90% 70% at 75% 40%, rgba(13,148,136,0.22), transparent 55%),
            radial-gradient(ellipse 55% 65% at 10% 85%, rgba(13,148,136,0.09), transparent),
            #0A0F0E
          `,
        }}
      >
        {/* Grain overlay */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize: "200px 200px",
          }}
        />

        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6">
          <div className="flex flex-col lg:flex-row lg:items-end gap-10 lg:gap-12 pt-14 lg:pt-20">

            {/* LEFT — Copy */}
            <div className="flex-1 pb-16 lg:pb-24 text-center lg:text-left">
              {/* Trust badge */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm font-medium text-white/60"
              >
                <span className="relative flex h-2 w-2 flex-shrink-0">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75" />
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                </span>
                10,000+ patients trust MedEase
              </motion.div>

              {/* Headline */}
              <motion.h1
                initial={{ opacity: 0, y: 28 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.65, delay: 0.07, ease: [0.22, 1, 0.36, 1] }}
                className="font-bold leading-[1.04] tracking-tight text-white"
                style={{ fontSize: "clamp(2.8rem, 7.5vw, 5.5rem)", textWrap: "balance" }}
              >
                Find a doctor.<br />
                <span className="text-primary">Book instantly.</span><br />
                Get better.
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.17, ease: [0.22, 1, 0.36, 1] }}
                className="mt-6 text-lg text-white/50 leading-relaxed max-w-md mx-auto lg:mx-0"
              >
                Book appointments with verified specialists in under 60 seconds — real-time updates, digital prescriptions, your entire health journey in one place.
              </motion.p>

              {/* CTAs */}
              <motion.div
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.27, ease: [0.22, 1, 0.36, 1] }}
                className="mt-9 flex flex-col sm:flex-row gap-3 justify-center lg:justify-start"
              >
                <Link
                  href="/register"
                  className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-7 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5 transition-all duration-200 gap-2"
                >
                  Get Started Free <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  href="/doctors"
                  className="inline-flex h-12 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-7 text-base font-semibold text-white hover:bg-white/10 transition-all"
                >
                  Browse Doctors
                </Link>
              </motion.div>

              {/* Avatar stack + stars */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.48, duration: 0.45 }}
                className="mt-9 flex items-center gap-4 justify-center lg:justify-start"
              >
                <div className="flex -space-x-2">
                  {["D", "P", "R", "S", "M"].map((l) => (
                    <div
                      key={l}
                      className="h-8 w-8 rounded-full border-2 border-[#0A0F0E] bg-primary/25 text-primary flex items-center justify-center text-[11px] font-bold"
                    >
                      {l}
                    </div>
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-0.5 mb-0.5">
                    {[1, 2, 3, 4, 5].map((i) => (
                      <Star key={i} className="h-3 w-3 fill-amber-400 text-amber-400" />
                    ))}
                  </div>
                  <p className="text-xs text-white/40">Rated 4.9 by 2,400+ reviews</p>
                </div>
              </motion.div>
            </div>

            {/* RIGHT — Image composition */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
              className="relative flex-shrink-0 self-end w-full lg:w-[420px] xl:w-[480px]"
            >
              {/* Glow behind image */}
              <div className="absolute inset-x-12 top-16 bottom-0 rounded-3xl bg-primary/18 blur-3xl" />

              {/* Photo */}
              <div className="relative rounded-t-3xl overflow-hidden border border-white/8 border-b-0">
                <Image
                  src="/hero-medical-team.png"
                  alt="Medical team"
                  width={480}
                  height={500}
                  className="w-full object-cover object-top"
                  priority
                  style={{ display: "block" }}
                />
                {/* Gradient fades photo into booking card */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#0A0F0E] via-[#0A0F0E]/25 to-transparent" />
              </div>

              {/* Booking card — overlaid at photo bottom */}
              <div className="absolute bottom-0 inset-x-0 px-5 pb-5">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <BookingCard />
                </motion.div>
              </div>

              {/* Floating: Verified */}
              <motion.div
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.85, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-6 -right-3 flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1.5 shadow-lg shadow-emerald-500/30"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-white" />
                <span className="text-xs font-semibold text-white">Verified</span>
              </motion.div>

              {/* Floating: Rating */}
              <motion.div
                initial={{ opacity: 0, x: -14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-20 -left-3 flex items-center gap-2 rounded-full border border-white/10 bg-black/50 backdrop-blur px-3 py-1.5"
              >
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                <span className="text-xs font-semibold text-white">4.9 Rating</span>
              </motion.div>

              {/* Floating: Available now */}
              <motion.div
                initial={{ opacity: 0, x: 14 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 1.15, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                className="absolute top-36 -right-3 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/50 backdrop-blur px-3 py-1.5"
              >
                <span className="h-2 w-2 rounded-full bg-primary" />
                <span className="text-xs font-medium text-white/70">Available Now</span>
              </motion.div>
            </motion.div>

          </div>
        </div>

        {/* Provider links */}
        <div className="absolute bottom-5 right-5 hidden lg:flex items-center gap-3 text-xs text-white/25">
          <Link href="/doctor-register" className="hover:text-white/50 transition-colors">Doctor Portal</Link>
          <span className="text-white/10">|</span>
          <Link href="/admin-register" className="hover:text-white/50 transition-colors">Admin Portal</Link>
        </div>
      </section>

      {/* ══════ MARQUEE ══════ */}
      <div className="border-y border-border bg-background py-4 space-y-3 overflow-hidden">
        <Marquee items={SPECS_ROW_A} />
        <Marquee items={SPECS_ROW_B} reverse />
      </div>

      {/* ══════ STATS BAR ══════ */}
      <section className="border-b border-border bg-background">
        <div className="mx-auto grid max-w-7xl grid-cols-2 sm:grid-cols-4 divide-x divide-border">
          {[
            { value: 10000, suffix: "+",  label: "Appointments Booked", icon: CalendarCheck },
            { value: 500,   suffix: "+",  label: "Verified Specialists", icon: Stethoscope  },
            { value: 98,    suffix: "%",  label: "Patient Satisfaction", icon: Activity     },
            { value: 24,    suffix: "/7", label: "Platform Access",      icon: Clock        },
          ].map((s) => (
            <FadeUp key={s.label} className="flex flex-col items-center justify-center py-9 px-4 gap-1">
              <s.icon className="h-4 w-4 text-primary mb-1 opacity-60" />
              <span className="text-3xl sm:text-4xl font-bold text-foreground">
                <AnimatedCount value={s.value} suffix={s.suffix} />
              </span>
              <span className="text-xs font-medium text-muted-foreground text-center">{s.label}</span>
            </FadeUp>
          ))}
        </div>
      </section>

      {/* ══════ FEATURES BENTO ══════ */}
      <section className="py-24 sm:py-32 bg-background">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">

          <FadeUp className="mb-14 max-w-xl">
            <h2
              className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground leading-tight"
              style={{ textWrap: "balance" }}
            >
              Everything you need,<br />nothing you don&apos;t.
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              A complete platform built for patients who value their time.
            </p>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">

            {/* Card 1 — 2/3: Find Specialists */}
            <FadeUp delay={0.04} className="sm:col-span-2">
              <div className="group relative h-full min-h-[300px] rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/30 transition-all duration-300 hover:shadow-[0_0_48px_rgba(13,148,136,0.09)]">
                <div className="absolute inset-0 opacity-[0.09] group-hover:opacity-[0.15] transition-opacity duration-500">
                  <Image src="/medical-3d.png" alt="" fill className="object-cover object-right-top" />
                </div>
                <div className="relative z-10 p-6 h-full flex flex-col">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                    <Search className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">Find Specialists</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-sm mb-5">
                    Browse 500+ verified doctors across 10+ specializations. Filter by location, experience, and availability.
                  </p>
                  <div className="flex flex-wrap gap-2 mt-auto">
                    {SPEC_CHIPS.map((s) => (
                      <div
                        key={s.label}
                        className={cn("flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium", s.bg, s.color)}
                      >
                        <s.icon className="h-3 w-3" />{s.label}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </FadeUp>

            {/* Card 2 — 1/3: Instant Booking */}
            <FadeUp delay={0.09}>
              <div className="group relative h-full min-h-[300px] rounded-2xl border border-border bg-card overflow-hidden hover:border-primary/30 transition-all duration-300 hover:shadow-[0_0_48px_rgba(13,148,136,0.09)]">
                <div className="absolute inset-0 opacity-[0.1] group-hover:opacity-[0.18] transition-opacity duration-500">
                  <Image src="/medical-booking-3d.png" alt="" fill className="object-cover object-center" />
                </div>
                <div className="relative z-10 p-6 h-full flex flex-col">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                    <CalendarCheck className="h-5 w-5" />
                  </div>
                  <h3 className="text-xl font-bold text-foreground mb-2">Instant Booking</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                    Pick a slot, pay securely via Razorpay, confirmed in under 60 seconds.
                  </p>
                  <div className="grid grid-cols-2 gap-2 mt-auto">
                    {["9:00 AM", "11:30 AM", "2:00 PM", "4:30 PM"].map((t, i) => (
                      <div
                        key={t}
                        className={cn(
                          "rounded-lg py-2 text-center text-xs font-medium",
                          i === 2 ? "bg-primary text-white" : "bg-secondary text-muted-foreground"
                        )}
                      >
                        {t}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </FadeUp>

            {/* Card 3 — 1/3: Notifications */}
            <FadeUp delay={0.14}>
              <div className="group h-full min-h-[270px] rounded-2xl border border-border bg-card overflow-hidden p-6 hover:border-primary/30 transition-all duration-300 hover:shadow-[0_0_48px_rgba(13,148,136,0.09)]">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                  <Bell className="h-5 w-5" />
                </div>
                <h3 className="text-xl font-bold text-foreground mb-2">Real-Time Alerts</h3>
                <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                  Instant notifications for approvals, reminders, and prescription updates.
                </p>
                <div className="space-y-2">
                  {NOTIFS.map((n) => (
                    <div key={n.label} className="flex items-center gap-2.5 rounded-lg bg-secondary/70 p-2.5">
                      <span className={cn("h-2 w-2 rounded-full flex-shrink-0", n.color)} />
                      <span className="text-xs text-muted-foreground">{n.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            </FadeUp>

            {/* Card 4 — 2/3: Digital Prescriptions */}
            <FadeUp delay={0.19} className="sm:col-span-2">
              <div className="group relative h-full min-h-[270px] rounded-2xl border border-border bg-card overflow-hidden p-6 hover:border-primary/30 transition-all duration-300 hover:shadow-[0_0_48px_rgba(13,148,136,0.09)]">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                  <FileText className="h-5 w-5" />
                </div>
                <div className="flex flex-col sm:flex-row gap-6">
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-foreground mb-2">Digital Prescriptions</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">
                      Receive prescriptions digitally after every consultation. Full medication history and doctor notes — anywhere, anytime.
                    </p>
                    <div className="flex items-center gap-2 text-sm font-medium text-primary">
                      <Check className="h-4 w-4" /> No more paper. No more loss.
                    </div>
                  </div>
                  <div className="flex-shrink-0 w-full sm:w-52">
                    <div className="rounded-xl border border-border bg-secondary/60 p-4 text-xs space-y-2.5">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-foreground">Prescription</span>
                        <span className="text-muted-foreground font-mono text-[11px]">Rx</span>
                      </div>
                      <div className="border-t border-border pt-2.5 space-y-1.5">
                        <div className="flex justify-between text-muted-foreground"><span>Amoxicillin</span><span>500mg</span></div>
                        <div className="flex justify-between text-muted-foreground"><span>3× daily</span><span>7 days</span></div>
                      </div>
                      <div className="border-t border-border pt-2.5 text-muted-foreground">Dr. Priya Sharma</div>
                    </div>
                  </div>
                </div>
                <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(ellipse_50%_60%_at_90%_90%,rgba(13,148,136,0.05),transparent)]" />
              </div>
            </FadeUp>

          </div>
        </div>
      </section>

      {/* ══════ HOW IT WORKS ══════ */}
      <section className="py-24 sm:py-32 bg-secondary/40 border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">

          <FadeUp className="mb-16 text-center">
            <h2
              className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground"
              style={{ textWrap: "balance" }}
            >
              From search to appointment<br />in three steps.
            </h2>
          </FadeUp>

          <div className="relative grid grid-cols-1 sm:grid-cols-3 gap-10 sm:gap-6">
            <div className="hidden sm:block absolute top-7 left-[calc(16.67%+28px)] right-[calc(16.67%+28px)] h-px bg-gradient-to-r from-primary/30 via-primary/60 to-primary/30" />
            {[
              { icon: Search,        step: "01", title: "Search",         desc: "Browse verified specialists by specialization, city, and availability. Read real patient reviews." },
              { icon: CalendarCheck, step: "02", title: "Book & Pay",     desc: "Select a convenient slot and pay securely via Razorpay. Booking confirmed instantly." },
              { icon: FileText,      step: "03", title: "Visit & Review", desc: "Attend your consultation and receive a digital prescription in your account." },
            ].map((item, i) => (
              <FadeUp key={item.title} delay={i * 0.1} className="flex flex-col items-center text-center">
                <div className="relative mb-6">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg shadow-primary/25">
                    <item.icon className="h-6 w-6" />
                  </div>
                  <span className="absolute -top-2 -right-2 flex h-5 w-5 items-center justify-center rounded-full bg-background border border-border text-[10px] font-bold text-muted-foreground">
                    {item.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-foreground mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed max-w-xs">{item.desc}</p>
              </FadeUp>
            ))}
          </div>

        </div>
      </section>

      {/* ══════ PORTALS ══════ */}
      <section className="py-24 sm:py-32 bg-background border-t border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">

          <FadeUp className="mb-14 text-center max-w-2xl mx-auto">
            <h2
              className="text-4xl sm:text-5xl font-bold tracking-tight text-foreground"
              style={{ textWrap: "balance" }}
            >
              Are you a healthcare provider?
            </h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Join MedEase to manage your practice, reach more patients, and grow your reputation.
            </p>
          </FadeUp>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 max-w-4xl mx-auto">
            {[
              {
                icon: Stethoscope,
                title: "Doctor Portal",
                sub: "Manage your practice",
                features: [
                  "Set your own availability & schedule",
                  "Approve and manage patient bookings",
                  "Issue digital prescriptions instantly",
                  "View ratings, reviews & analytics",
                ],
                href: "/doctor-register",
                cta: "Join as Doctor",
                outline: false,
              },
              {
                icon: ShieldCheck,
                title: "Admin Portal",
                sub: "Platform management",
                features: [
                  "Manage all users, doctors & patients",
                  "Full platform analytics & revenue reports",
                  "Appointment and booking oversight",
                  "System settings and configuration",
                ],
                href: "/admin-register",
                cta: "Admin Access",
                outline: true,
              },
            ].map((p, i) => (
              <FadeUp key={p.title} delay={i * 0.07}>
                <div className="group relative rounded-2xl border border-border bg-card p-8 overflow-hidden hover:border-primary/40 transition-all duration-300 hover:shadow-[0_8px_48px_rgba(13,148,136,0.1)]">
                  <div className="flex items-start gap-4 mb-6">
                    <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary flex-shrink-0">
                      <p.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-foreground">{p.title}</h3>
                      <p className="text-sm text-muted-foreground mt-0.5">{p.sub}</p>
                    </div>
                  </div>
                  <ul className="space-y-2.5 mb-7">
                    {p.features.map((f) => (
                      <li key={f} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                        <Check className="h-4 w-4 text-primary shrink-0 mt-0.5" />{f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    href={p.href}
                    className={cn(
                      p.outline ? buttonVariants({ variant: "outline" }) : buttonVariants(),
                      "w-full rounded-xl h-11 font-semibold gap-2",
                      p.outline && "border-2"
                    )}
                  >
                    {p.cta} <ArrowRight className="h-4 w-4" />
                  </Link>
                  <div className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 bg-[radial-gradient(ellipse_60%_70%_at_80%_80%,rgba(13,148,136,0.05),transparent)]" />
                </div>
              </FadeUp>
            ))}
          </div>

        </div>
      </section>

      {/* ══════ CTA ══════ */}
      <section
        className="py-24 sm:py-32 relative overflow-hidden"
        style={{
          background: `
            radial-gradient(ellipse 70% 90% at 50% 110%, rgba(13,148,136,0.32), transparent),
            #0A0F0E
          `,
        }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.04]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
            backgroundSize: "200px 200px",
          }}
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-[0.025]"
          style={{
            backgroundImage: `linear-gradient(rgba(255,255,255,0.6) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.6) 1px, transparent 1px)`,
            backgroundSize: "48px 48px",
          }}
        />
        <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
          <FadeUp>
            <h2
              className="text-4xl sm:text-6xl font-bold text-white tracking-tight leading-[1.1]"
              style={{ textWrap: "balance" }}
            >
              Your health journey starts here.
            </h2>
          </FadeUp>
          <FadeUp delay={0.1}>
            <p className="mt-5 text-lg sm:text-xl text-white/50 leading-relaxed max-w-lg mx-auto">
              Join thousands of patients who trust MedEase for reliable, instant healthcare access. Create your free account today.
            </p>
          </FadeUp>
          <FadeUp delay={0.2} className="mt-10 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              href="/register"
              className="inline-flex h-12 items-center justify-center rounded-xl bg-primary px-8 text-base font-semibold text-primary-foreground shadow-lg shadow-primary/30 hover:shadow-primary/50 hover:-translate-y-0.5 transition-all duration-200 gap-2"
            >
              Create Free Account <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/doctors"
              className="inline-flex h-12 items-center justify-center rounded-xl border border-white/15 bg-white/5 px-8 text-base font-semibold text-white hover:bg-white/10 transition-all"
            >
              Browse Doctors
            </Link>
          </FadeUp>
        </div>
      </section>

    </div>
  );
}
