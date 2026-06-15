"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { DoctorCard } from "@/components/doctors/doctor-card";
import { Skeleton } from "@/components/ui/skeleton";
import { Stethoscope } from "lucide-react";

interface Doctor {
  _id: string;
  username: string;
  email: string;
  Dr_type: string;
  bio: string;
  experience: number;
  qualification: string;
  consultationFee: number;
  location: string;
  availableSlots: number;
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/doctors?all=true")
      .then((r) => r.json())
      .then(setDoctors)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

      {/* ── Page hero header ── */}
      <div className="relative mb-10 overflow-hidden rounded-2xl border border-border bg-card">
        {/* medical-3d image as subtle background */}
        <div className="absolute inset-0 opacity-[0.06]">
          <Image src="/medical-3d.png" alt="" fill className="object-cover object-right" />
        </div>
        {/* Teal glow accent */}
        <div aria-hidden className="absolute inset-0" style={{ background: "radial-gradient(ellipse 50% 80% at 100% 50%, rgba(13,148,136,0.06), transparent)" }} />

        <div className="relative z-10 px-6 py-8 sm:px-10 sm:py-10">
          <h1
            className="text-3xl sm:text-4xl font-bold text-foreground tracking-tight"
            style={{ textWrap: "balance" }}
          >
            Find Your Specialist
          </h1>
          <p className="mt-2 text-base text-muted-foreground max-w-xl">
            Verified specialists across 10+ medical fields. All doctors reviewed for expertise and patient satisfaction.
          </p>

          <div className="mt-6 flex items-center gap-6">
            <div>
              <p className="text-2xl font-bold text-primary tabular-nums">500+</p>
              <p className="text-xs text-muted-foreground mt-0.5">Specialists</p>
            </div>
            <div className="h-8 w-px bg-border" />
            <div>
              <p className="text-2xl font-bold text-primary tabular-nums">10+</p>
              <p className="text-xs text-muted-foreground mt-0.5">Specializations</p>
            </div>
            {!loading && doctors.length > 0 && (
              <>
                <div className="h-8 w-px bg-border" />
                <div>
                  <p className="text-2xl font-bold text-foreground tabular-nums">{doctors.length}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">Available now</p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ── Doctor grid ── */}
      {loading ? (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : doctors.length === 0 ? (
        <div className="py-20 text-center">
          <Stethoscope className="h-10 w-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-muted-foreground">No doctors registered yet. Check back soon!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {doctors.map((doc) => (
            <DoctorCard key={doc._id} {...doc} />
          ))}
        </div>
      )}
    </div>
  );
}
