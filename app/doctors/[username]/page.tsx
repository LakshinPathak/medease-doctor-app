"use client";

import { useState, useEffect, use } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  Heart, Droplets, Ear, Stethoscope, Brain, Bone, Baby, SmilePlus, Eye,
  MapPin, Mail, Phone, Clock, GraduationCap, IndianRupee, CalendarDays, ArrowLeft,
  type LucideIcon,
} from "lucide-react";

interface DoctorProfile {
  _id: string; username: string; email: string; Dr_type: string;
  bio: string; experience: number; qualification: string;
  consultationFee: number; location: string; phone: string;
  availableSlots: number; createdAt: string;
}

const SPEC_ICONS: Record<string, { icon: LucideIcon; color: string; bg: string; ring: string }> = {
  Cardiologist:      { icon: Heart,       color: "text-red-500",    bg: "bg-red-500/10",    ring: "ring-red-500/20" },
  Dermatologist:     { icon: Droplets,    color: "text-pink-500",   bg: "bg-pink-500/10",   ring: "ring-pink-500/20" },
  Neurologist:       { icon: Brain,       color: "text-purple-500", bg: "bg-purple-500/10", ring: "ring-purple-500/20" },
  Orthopedic:        { icon: Bone,        color: "text-amber-500",  bg: "bg-amber-500/10",  ring: "ring-amber-500/20" },
  Pediatrician:      { icon: Baby,        color: "text-green-500",  bg: "bg-green-500/10",  ring: "ring-green-500/20" },
  ENT:               { icon: Ear,         color: "text-indigo-500", bg: "bg-indigo-500/10", ring: "ring-indigo-500/20" },
  Psychiatrist:      { icon: SmilePlus,   color: "text-cyan-500",   bg: "bg-cyan-500/10",   ring: "ring-cyan-500/20" },
  General_physician: { icon: Stethoscope, color: "text-teal-500",   bg: "bg-teal-500/10",   ring: "ring-teal-500/20" },
  "Eye Specialist":  { icon: Eye,         color: "text-blue-500",   bg: "bg-blue-500/10",   ring: "ring-blue-500/20" },
};

function DetailRow({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between text-sm py-1">
      <span className="flex items-center gap-2 text-muted-foreground">
        <Icon className="h-4 w-4 flex-shrink-0" />{label}
      </span>
      <span className="font-medium text-foreground text-right max-w-[55%] truncate">{value}</span>
    </div>
  );
}

export default function DoctorProfilePage({ params }: { params: Promise<{ username: string }> }) {
  const { username } = use(params);
  const [doctor, setDoctor] = useState<DoctorProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`/api/doctors/${username}`)
      .then((r) => { if (!r.ok) { setError("Doctor not found"); return null; } return r.json(); })
      .then((d) => { if (d) setDoctor(d); })
      .catch(() => setError("Failed to load doctor profile"))
      .finally(() => setLoading(false));
  }, [username]);

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8 space-y-4 sm:px-6">
        <Skeleton className="h-7 w-36" />
        <Skeleton className="h-52 rounded-2xl" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Skeleton className="h-44 rounded-xl" />
          <Skeleton className="h-44 rounded-xl" />
        </div>
      </div>
    );
  }

  if (error || !doctor) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6">
        <Stethoscope className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
        <h2 className="text-xl font-medium text-foreground mb-2">{error || "Doctor not found"}</h2>
        <Link href="/doctors" className={cn(buttonVariants({ variant: "outline" }), "mt-4 gap-2")}>
          <ArrowLeft className="h-4 w-4" /> Back to Doctors
        </Link>
      </div>
    );
  }

  const specLabel = doctor.Dr_type?.replace("_", " ") || "Specialist";
  const specInfo = SPEC_ICONS[doctor.Dr_type] || { icon: Stethoscope, color: "text-teal-500", bg: "bg-teal-500/10", ring: "ring-teal-500/20" };
  const SpecIcon = specInfo.icon;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">

      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-sm text-muted-foreground">
        <Link href="/doctors" className="hover:text-foreground transition-colors flex items-center gap-1.5">
          <ArrowLeft className="h-3.5 w-3.5" /> Doctors
        </Link>
        <span className="text-border">/</span>
        <span className="text-foreground font-medium">Dr. {doctor.username}</span>
      </nav>

      {/* ── Profile hero ── */}
      <div className="mb-6 rounded-2xl border border-border bg-card overflow-hidden">
        {/* Specialty color stripe */}
        <div className={cn("h-1.5 w-full", specInfo.bg.replace("/10", "/50"))} />

        <div className="p-6 sm:p-8">
          <div className="flex flex-col sm:flex-row sm:items-start gap-5">
            {/* Specialty icon */}
            <div className={cn("flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl ring-4", specInfo.bg, specInfo.ring)}>
              <SpecIcon className={cn("h-9 w-9", specInfo.color)} />
            </div>

            <div className="flex-1 min-w-0">
              <h1 className="text-2xl sm:text-3xl font-bold text-foreground tracking-tight">
                Dr. {doctor.username}
              </h1>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <span className={cn("inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold", specInfo.bg, specInfo.color)}>
                  {specLabel}
                </span>
                <span className="inline-flex items-center rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  {doctor.experience} yr{doctor.experience !== 1 ? "s" : ""} experience
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs font-medium text-muted-foreground">
                  <MapPin className="h-3 w-3" />{doctor.location || "India"}
                </span>
              </div>

              {/* Bio */}
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                {doctor.bio || "Experienced medical professional dedicated to providing quality patient care."}
              </p>
            </div>

            {/* Fee + slots */}
            <div className="flex-shrink-0 sm:text-right">
              <div className="inline-flex flex-col items-start sm:items-end gap-1">
                <p className="text-2xl font-bold text-foreground">₹{doctor.consultationFee}</p>
                <p className="text-xs text-muted-foreground">per consultation</p>
                {doctor.availableSlots > 0 ? (
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-600">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    {doctor.availableSlots} slot{doctor.availableSlots !== 1 ? "s" : ""} open
                  </span>
                ) : (
                  <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-xs font-medium text-muted-foreground">
                    No slots available
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ── Details grid ── */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 mb-8">
        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Professional Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 divide-y divide-border">
            <DetailRow icon={GraduationCap} label="Qualification"    value={doctor.qualification || "MBBS"} />
            <DetailRow icon={Clock}         label="Experience"        value={`${doctor.experience} years`} />
            <DetailRow icon={Stethoscope}   label="Specialization"    value={specLabel} />
            <DetailRow icon={IndianRupee}   label="Consultation Fee"  value={`₹${doctor.consultationFee}`} />
          </CardContent>
        </Card>

        <Card className="shadow-card">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Contact & Availability</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1 divide-y divide-border">
            <DetailRow icon={Mail}          label="Email"            value={doctor.email} />
            <DetailRow icon={MapPin}        label="Location"         value={doctor.location || "India"} />
            <DetailRow icon={Phone}         label="Phone"            value={doctor.phone || "On request"} />
            <DetailRow icon={CalendarDays}  label="Available Slots"  value={`${doctor.availableSlots} slot${doctor.availableSlots !== 1 ? "s" : ""}`} />
          </CardContent>
        </Card>
      </div>

      {/* ── CTA ── */}
      <div className="rounded-2xl border border-border bg-card p-6 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-foreground">Ready to book a consultation?</h3>
          <p className="text-sm text-muted-foreground mt-0.5">Sign in or create a free account to book instantly.</p>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          <Link href="/doctors">
            <Button variant="outline" size="lg" className="gap-2">
              <ArrowLeft className="h-4 w-4" /> All Doctors
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" className="gap-2 px-6">Book Appointment</Button>
          </Link>
        </div>
      </div>

    </div>
  );
}
