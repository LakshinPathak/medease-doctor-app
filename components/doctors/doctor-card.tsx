import Link from "next/link";
import { cn } from "@/lib/utils";
import {
  Heart, Droplets, Brain, Bone, Baby, Ear, SmilePlus, Stethoscope, Eye,
  MapPin, GraduationCap, Clock, ArrowRight,
  type LucideIcon,
} from "lucide-react";

interface DoctorCardProps {
  username: string;
  email: string;
  Dr_type: string;
  bio: string;
  experience: number;
  qualification: string;
  consultationFee: number;
  location: string;
  availableSlots?: number;
}

const SPEC_CONFIG: Record<string, { icon: LucideIcon; color: string; bg: string }> = {
  Cardiologist:      { icon: Heart,       color: "text-red-500",    bg: "bg-red-500/10" },
  Dermatologist:     { icon: Droplets,    color: "text-pink-500",   bg: "bg-pink-500/10" },
  Neurologist:       { icon: Brain,       color: "text-purple-500", bg: "bg-purple-500/10" },
  Orthopedic:        { icon: Bone,        color: "text-amber-500",  bg: "bg-amber-500/10" },
  Pediatrician:      { icon: Baby,        color: "text-green-500",  bg: "bg-green-500/10" },
  ENT:               { icon: Ear,         color: "text-indigo-500", bg: "bg-indigo-500/10" },
  Psychiatrist:      { icon: SmilePlus,   color: "text-cyan-500",   bg: "bg-cyan-500/10" },
  General_physician: { icon: Stethoscope, color: "text-teal-500",   bg: "bg-teal-500/10" },
  "Eye Specialist":  { icon: Eye,         color: "text-blue-500",   bg: "bg-blue-500/10" },
};

export function DoctorCard({
  username, Dr_type, bio, experience, qualification, consultationFee, location, availableSlots,
}: DoctorCardProps) {
  const specLabel = Dr_type?.replace("_", " ") || "Specialist";
  const config = SPEC_CONFIG[Dr_type] || { icon: Stethoscope, color: "text-teal-500", bg: "bg-teal-500/10" };
  const IconComp = config.icon;
  const hasSlots = availableSlots !== undefined && availableSlots > 0;

  return (
    <Link href={`/doctors/${username}`} className="group block">
      <div className="h-full rounded-2xl border border-border bg-card overflow-hidden transition-all duration-200 hover:border-primary/30 hover:shadow-[0_4px_28px_rgba(13,148,136,0.10)] hover:-translate-y-0.5">

        {/* Specialty color bar */}
        <div className={cn("h-1 w-full", config.bg.replace("/10", "/40"))} />

        <div className="p-5">
          {/* Header: icon + name + fee */}
          <div className="flex items-start gap-3.5 mb-3.5">
            <div className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-xl", config.bg)}>
              <IconComp className={cn("h-5 w-5", config.color)} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="text-base font-semibold text-foreground truncate leading-tight">
                Dr. {username}
              </h3>
              <p className={cn("text-xs font-medium mt-0.5", config.color)}>{specLabel}</p>
            </div>
            <div className="flex-shrink-0 text-right">
              <p className="text-base font-bold text-foreground">₹{consultationFee}</p>
              <p className="text-[10px] text-muted-foreground">per visit</p>
            </div>
          </div>

          {/* Bio */}
          <p className="text-sm text-muted-foreground line-clamp-2 mb-4 leading-relaxed">
            {bio || "Experienced medical professional dedicated to patient care."}
          </p>

          {/* Meta */}
          <div className="flex flex-wrap gap-x-3.5 gap-y-1.5 mb-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1"><MapPin className="h-3 w-3 flex-shrink-0" />{location || "India"}</span>
            <span className="flex items-center gap-1"><Clock className="h-3 w-3 flex-shrink-0" />{experience} yrs exp</span>
            <span className="flex items-center gap-1"><GraduationCap className="h-3 w-3 flex-shrink-0" />{qualification || "MBBS"}</span>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between pt-3.5 border-t border-border">
            <span className="text-xs text-muted-foreground">
              {availableSlots !== undefined ? (
                <>
                  <span className={cn("font-semibold", hasSlots ? "text-emerald-500" : "text-muted-foreground")}>
                    {availableSlots}
                  </span>
                  {" "}{availableSlots !== 1 ? "slots" : "slot"} available
                </>
              ) : (
                <span className="text-muted-foreground/50">No slots listed</span>
              )}
            </span>
            <span className="flex items-center gap-1 text-xs font-semibold text-primary group-hover:gap-1.5 transition-all duration-150">
              View Profile <ArrowRight className="h-3 w-3" />
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}
