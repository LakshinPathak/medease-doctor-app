"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { useSession } from "next-auth/react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  Calendar, Clock, CheckCircle2, Users, Search,
  Heart, Droplets, Ear, Stethoscope, Brain, Bone, Baby, SmilePlus, Eye,
  Star, Pill, Trash2, CreditCard, BookOpen, Activity, BarChart3,
  Wallet, Target,
  type LucideIcon
} from "lucide-react";

const SPECIALIZATION_MAP: Record<string, string> = {
  Heart: "Cardiologist",
  Skin: "Dermatologist",
  ENT: "ENT",
  General: "General_physician",
  Brain: "Neurologist",
  Bones: "Orthopedic",
  Child: "Pediatrician",
  Mental: "Psychiatrist",
  Eye: "Eye Specialist",
};

const SPEC_ICONS: Record<string, { icon: LucideIcon; color: string; bg: string; ring: string }> = {
  Heart:   { icon: Heart,       color: "text-red-500",    bg: "bg-red-500/10",    ring: "ring-red-500/30" },
  Skin:    { icon: Droplets,    color: "text-pink-500",   bg: "bg-pink-500/10",   ring: "ring-pink-500/30" },
  ENT:     { icon: Ear,         color: "text-indigo-500", bg: "bg-indigo-500/10", ring: "ring-indigo-500/30" },
  General: { icon: Stethoscope, color: "text-teal-500",   bg: "bg-teal-500/10",   ring: "ring-teal-500/30" },
  Brain:   { icon: Brain,       color: "text-purple-500", bg: "bg-purple-500/10", ring: "ring-purple-500/30" },
  Bones:   { icon: Bone,        color: "text-amber-500",  bg: "bg-amber-500/10",  ring: "ring-amber-500/30" },
  Child:   { icon: Baby,        color: "text-green-500",  bg: "bg-green-500/10",  ring: "ring-green-500/30" },
  Mental:  { icon: SmilePlus,   color: "text-cyan-500",   bg: "bg-cyan-500/10",   ring: "ring-cyan-500/30" },
  Eye:     { icon: Eye,         color: "text-blue-500",   bg: "bg-blue-500/10",   ring: "ring-blue-500/30" },
};

const getGreeting = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

interface Doctor { username: string; email: string; Dr_type: string; availableSlots: number; }
interface Slot { _id: string; Appointment_id: string; Appointment_Date: string; Appointment_Day: string; availableTime: string; loggedInUser: string; }
interface Booking { _id: string; P_name: string; Appointment_id: string; Appointment_Date: string; availableTime: string; Appointment_Day: string; D_name: string; isApproved: boolean; }
interface Medication { name: string; dosage: string; frequency: string; duration: string; }
interface Prescription { _id: string; diagnosis: string; medications: Medication[]; notes: string; doctor: string; createdAt: string; }
interface PatientStats { totalAppointments: number; upcomingCount: number; completedCount: number; pendingCount: number; doctorsVisited: number; doctorNames?: string[]; }

export default function PatientDashboard() {
  const { data: session } = useSession();
  const username = (session?.user as { username?: string })?.username || "";
  const [selectedSpecs, setSelectedSpecs] = useState<string[]>([]);
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [selectedDoctor, setSelectedDoctor] = useState<string>("");
  const [slots, setSlots] = useState<Slot[]>([]);
  const [myBookings, setMyBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasPaid, setHasPaid] = useState(() => {
    if (typeof window !== "undefined") return sessionStorage.getItem("hasPaid") === "1";
    return false;
  });
  const [reviewBookingId, setReviewBookingId] = useState<string>("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState("");
  const [reviewedBookings, setReviewedBookings] = useState<Set<string>>(new Set());
  const [viewingPrescription, setViewingPrescription] = useState<Prescription | null>(null);
  const [prescribedBookings, setPrescribedBookings] = useState<Set<string>>(new Set());
  const [stats, setStats] = useState<PatientStats | null>(null);

  const fetchMyBookings = useCallback(async () => {
    if (!username) return;
    try {
      const res = await fetch(`/api/bookings?patient=${username}`);
      setMyBookings(await res.json());
    } catch { toast.error("Failed to fetch bookings"); }
  }, [username]);

  const fetchStats = useCallback(async () => {
    if (!username) return;
    try {
      const res = await fetch("/api/analytics?role=patient");
      setStats(await res.json());
    } catch { /* silent */ }
  }, [username]);

  useEffect(() => { fetchMyBookings(); fetchStats(); }, [fetchMyBookings, fetchStats]);

  useEffect(() => {
    if (myBookings.length === 0) return;
    const checkBookingStatus = async () => {
      const prescribed = new Set<string>();
      const reviewed = new Set<string>();
      for (const booking of myBookings.filter(b => b.isApproved)) {
        try {
          const [rxRes, revRes] = await Promise.all([
            fetch(`/api/prescriptions?bookingId=${booking._id}`),
            fetch(`/api/reviews/check?bookingId=${booking._id}`),
          ]);
          if ((await rxRes.json()).prescription) prescribed.add(booking._id);
          if ((await revRes.json()).exists) reviewed.add(booking._id);
        } catch { /* silent */ }
      }
      setPrescribedBookings(prescribed);
      setReviewedBookings(reviewed);
    };
    checkBookingStatus();
  }, [myBookings]);

  const totalSpent = (stats?.completedCount ?? 0) * 500;
  const completionRate = (stats?.totalAppointments ?? 0) > 0
    ? Math.round(((stats?.completedCount ?? 0) / (stats?.totalAppointments ?? 1)) * 100)
    : 0;
  const approvalRate = (stats?.totalAppointments ?? 0) > 0
    ? Math.round(((stats?.upcomingCount ?? 0) + (stats?.completedCount ?? 0)) / (stats?.totalAppointments ?? 1) * 100)
    : 0;

  const monthlyActivity = useMemo(() => {
    if (!myBookings.length) return [];
    const map: Record<string, number> = {};
    myBookings.forEach(b => {
      try {
        const d = new Date(b.Appointment_Date);
        if (!isNaN(d.getTime())) {
          const key = d.toLocaleString("en-US", { month: "short" });
          map[key] = (map[key] || 0) + 1;
        }
      } catch { /* skip */ }
    });
    const order = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
    return order.filter(m => map[m]).map(month => ({ month, count: map[month] }));
  }, [myBookings]);

  const searchDoctors = async () => {
    if (selectedSpecs.length === 0) { toast.error("Select at least one specialization"); return; }
    setLoading(true);
    try {
      const types = selectedSpecs.map(s => SPECIALIZATION_MAP[s]).join(",");
      const data = await fetch(`/api/doctors?types=${types}`).then(r => r.json());
      setDoctors(data);
      setSelectedDoctor("");
      setSlots([]);
    } catch { toast.error("Failed to search doctors"); }
    finally { setLoading(false); }
  };

  const viewSlots = async (doctorName: string) => {
    setSelectedDoctor(doctorName);
    try {
      setSlots(await fetch(`/api/appointments?doctor=${doctorName}`).then(r => r.json()));
    } catch { toast.error("Failed to fetch slots"); }
  };

  const bookAppointment = async (slot: Slot) => {
    try {
      const data = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Appointment_id: slot.Appointment_id, Appointment_Date: slot.Appointment_Date, availableTime: slot.availableTime, Appointment_Day: slot.Appointment_Day, D_name: slot.loggedInUser }),
      }).then(r => r.json());
      if (data.success) { toast.success("Appointment booked!"); setHasPaid(false); sessionStorage.removeItem("hasPaid"); fetchMyBookings(); fetchStats(); }
      else toast.error(data.message);
    } catch { toast.error("Failed to book"); }
  };

  const deleteBooking = async (id: string) => {
    try {
      const data = await fetch("/api/bookings", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId: id }) }).then(r => r.json());
      if (data.success) { toast.success("Booking deleted!"); fetchMyBookings(); fetchStats(); }
      else toast.error(data.message);
    } catch { toast.error("Failed to delete"); }
  };

  const handlePayment = async (slot: Slot) => {
    try {
      const data = await fetch("/api/payment/create-order", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ amount: 500 }) }).then(r => r.json());
      if (!data.success) { toast.error("Failed to create order"); return; }
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        amount: data.order.amount, currency: data.order.currency,
        name: "MedEase", description: `Consultation with Dr. ${slot.loggedInUser}`,
        order_id: data.order.id,
        handler: () => { setHasPaid(true); sessionStorage.setItem("hasPaid", "1"); toast.success("Payment successful! You can now book."); },
        prefill: { name: username }, theme: { color: "#2DD4BF" },
      };
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      new (window as any).Razorpay(options).open();
    } catch { toast.error("Payment failed"); }
  };

  const submitReview = async () => {
    if (!reviewBookingId) return;
    try {
      const data = await fetch("/api/reviews", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId: reviewBookingId, rating: reviewRating, comment: reviewComment }) }).then(r => r.json());
      if (data.success) {
        toast.success("Review submitted!");
        setReviewedBookings(new Set([...reviewedBookings, reviewBookingId]));
        setReviewBookingId(""); setReviewRating(5); setReviewComment("");
      } else toast.error(data.message);
    } catch { toast.error("Failed to submit review"); }
  };

  const viewPrescription = async (bookingId: string) => {
    try {
      const data = await fetch(`/api/prescriptions?bookingId=${bookingId}`).then(r => r.json());
      if (data.prescription) setViewingPrescription(data.prescription);
      else toast.error("No prescription found");
    } catch { toast.error("Failed to load prescription"); }
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
  const toggleSpec = (spec: string) => setSelectedSpecs(prev => prev.includes(spec) ? prev.filter(s => s !== spec) : [...prev, spec]);

  const StarRating = ({ value, onChange }: { value: number; onChange: (v: number) => void }) => (
    <div className="flex gap-1">
      {[1,2,3,4,5].map(star => (
        <button key={star} type="button" onClick={() => onChange(star)}
          className={`transition-colors ${star <= value ? "text-amber-400" : "text-muted-foreground/30"}`}>
          <Star className="h-6 w-6" fill={star <= value ? "currentColor" : "none"} />
        </button>
      ))}
    </div>
  );

  return (
    <DashboardShell>
      <script src="https://checkout.razorpay.com/v1/checkout.js" async />
      <div className="px-4 py-6 sm:px-6 space-y-6">

        {/* ── Premium welcome banner ── */}
        <div className="relative overflow-hidden rounded-2xl border border-border bg-card px-6 py-5">
          <div aria-hidden className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(45,212,191,0.12), transparent)" }} />
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-sm text-muted-foreground">{getGreeting()},</p>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-0.5 capitalize">
                {username.replace(/_/g, " ") || "Patient"}
              </h1>
              <p className="text-sm text-muted-foreground mt-1.5 flex items-center gap-1.5">
                <Activity className="h-3.5 w-3.5" />
                {new Date().toLocaleDateString("en-IN", { weekday: "long", month: "long", day: "numeric" })}
              </p>
            </div>
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary text-2xl font-bold flex-shrink-0 select-none">
              {username.charAt(0).toUpperCase() || "P"}
            </div>
          </div>
        </div>

        {/* ── Stat cards ── */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {([
            { label: "Total Appointments", value: stats?.totalAppointments ?? 0, icon: Calendar,    iconColor: "text-primary",     iconBg: "bg-primary/10",    hex: "#0D9488" },
            { label: "Upcoming",           value: stats?.upcomingCount ?? 0,     icon: Clock,        iconColor: "text-blue-400",    iconBg: "bg-blue-500/10",   hex: "#60a5fa" },
            { label: "Completed",          value: stats?.completedCount ?? 0,    icon: CheckCircle2, iconColor: "text-emerald-400", iconBg: "bg-emerald-500/10",hex: "#34d399" },
            { label: "Doctors Visited",    value: stats?.doctorsVisited ?? 0,    icon: Users,        iconColor: "text-amber-400",   iconBg: "bg-amber-500/10",  hex: "#fbbf24" },
          ] as const).map(stat => (
            <Card key={stat.label} className="card-interactive shadow-card group relative overflow-hidden"
              style={{ borderTop: `2px solid ${stat.hex}50` }}>
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">{stat.label}</p>
                    <div className="text-3xl font-bold tabular-nums leading-none mt-2">{stat.value}</div>
                  </div>
                  <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-110", stat.iconBg)}>
                    <stat.icon className={cn("h-5 w-5", stat.iconColor)} />
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* ── Main tabs ── */}
        <Tabs defaultValue="find" className="space-y-4">
          <TabsList className="grid w-full max-w-lg grid-cols-3">
            <TabsTrigger value="find" className="gap-1.5">
              <Search className="h-3.5 w-3.5" /> Find Doctors
            </TabsTrigger>
            <TabsTrigger value="bookings" className="gap-1.5">
              <BookOpen className="h-3.5 w-3.5" /> Bookings ({myBookings.length})
            </TabsTrigger>
            <TabsTrigger value="analytics" className="gap-1.5">
              <BarChart3 className="h-3.5 w-3.5" /> Analytics
            </TabsTrigger>
          </TabsList>

          {/* ── Find Doctors tab ── */}
          <TabsContent value="find" className="space-y-4">
            <Card className="shadow-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-medium">What kind of specialist do you need?</CardTitle>
                <p className="text-sm text-muted-foreground">Select one or more specializations to find available doctors</p>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 sm:grid-cols-5 lg:grid-cols-9 gap-2.5">
                  {Object.keys(SPECIALIZATION_MAP).map(spec => {
                    const s = SPEC_ICONS[spec] || { icon: Stethoscope, color: "text-muted-foreground", bg: "bg-muted", ring: "ring-border" };
                    const isSelected = selectedSpecs.includes(spec);
                    return (
                      <button key={spec} onClick={() => toggleSpec(spec)}
                        className={cn(
                          "flex flex-col items-center gap-2 rounded-xl border-2 px-2 py-3.5 text-xs font-medium transition-all",
                          isSelected
                            ? `border-primary/50 ${s.bg} ${s.color} ring-2 ${s.ring} shadow-sm`
                            : "border-transparent bg-secondary/50 text-muted-foreground hover:bg-secondary hover:text-foreground"
                        )}>
                        <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl transition-all", isSelected ? `${s.bg} ${s.color}` : "bg-muted/50 text-muted-foreground")}>
                          <s.icon className="h-5 w-5" />
                        </div>
                        {spec}
                      </button>
                    );
                  })}
                </div>
                <div className="mt-5 flex items-center gap-3">
                  <Button onClick={searchDoctors} disabled={loading || selectedSpecs.length === 0} className="gap-2">
                    <Search className="h-4 w-4" />
                    {loading ? "Searching..." : `Search${selectedSpecs.length > 0 ? ` (${selectedSpecs.length})` : ""}`}
                  </Button>
                  {selectedSpecs.length > 0 && (
                    <button onClick={() => setSelectedSpecs([])} className="text-xs text-muted-foreground hover:text-foreground transition-colors">
                      Clear all
                    </button>
                  )}
                </div>
              </CardContent>
            </Card>

            {doctors.length > 0 && (
              <Card className="shadow-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium">{doctors.length} Doctor{doctors.length !== 1 ? "s" : ""} Found</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  <div className="dashboard-table">
                    <Table>
                      <TableHeader>
                        <TableRow><TableHead>Doctor</TableHead><TableHead>Email</TableHead><TableHead>Specialization</TableHead><TableHead>Slots</TableHead><TableHead /></TableRow>
                      </TableHeader>
                      <TableBody>
                        {doctors.map(doc => (
                          <TableRow key={doc.username}>
                            <TableCell className="font-medium">Dr. {doc.username}</TableCell>
                            <TableCell className="text-muted-foreground text-sm">{doc.email}</TableCell>
                            <TableCell><Badge variant="secondary">{doc.Dr_type?.replace("_", " ")}</Badge></TableCell>
                            <TableCell><span className="tabular-nums font-semibold">{doc.availableSlots}</span></TableCell>
                            <TableCell><Button size="sm" variant="outline" onClick={() => viewSlots(doc.username)}>View Slots</Button></TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                </CardContent>
              </Card>
            )}

            {selectedDoctor && (
              <Card className="shadow-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium">Dr. {selectedDoctor}&apos;s Available Slots</CardTitle>
                </CardHeader>
                <CardContent className="p-0">
                  {slots.length === 0 ? (
                    <p className="text-muted-foreground p-6 text-center text-sm">No available slots</p>
                  ) : (
                    <div className="dashboard-table">
                      <Table>
                        <TableHeader>
                          <TableRow><TableHead>Date</TableHead><TableHead>Day</TableHead><TableHead>Time</TableHead><TableHead>Payment</TableHead><TableHead /></TableRow>
                        </TableHeader>
                        <TableBody>
                          {slots.map(slot => (
                            <TableRow key={slot.Appointment_id}>
                              <TableCell className="font-medium">{formatDate(slot.Appointment_Date)}</TableCell>
                              <TableCell className="text-muted-foreground">{slot.Appointment_Day}</TableCell>
                              <TableCell><span className="inline-flex items-center gap-1 rounded-md bg-primary/10 text-primary px-2.5 py-1 text-sm font-medium">{slot.availableTime}</span></TableCell>
                              <TableCell>
                                <span className={hasPaid ? "payment-badge payment-badge-paid" : "payment-badge"}>
                                  <CreditCard className="h-3.5 w-3.5" />
                                  {hasPaid ? "Paid" : "₹500"}
                                </span>
                              </TableCell>
                              <TableCell>
                                <Button size="sm" onClick={() => { if (!hasPaid) handlePayment(slot); else bookAppointment(slot); }}>
                                  {hasPaid ? "Book Now" : "Pay First"}
                                </Button>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* ── My Bookings tab ── */}
          <TabsContent value="bookings">
            <Card className="shadow-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium">My Appointments</CardTitle>
              </CardHeader>
              <CardContent className="p-0">
                {!username ? <Skeleton className="h-20 w-full m-4" /> : myBookings.length === 0 ? (
                  <div className="py-12 text-center">
                    <Calendar className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
                    <p className="text-sm text-muted-foreground">No appointments booked yet</p>
                    <p className="text-xs text-muted-foreground mt-1">Switch to &ldquo;Find Doctors&rdquo; to get started</p>
                  </div>
                ) : (
                  <div className="dashboard-table">
                    <Table>
                      <TableHeader>
                        <TableRow><TableHead>Doctor</TableHead><TableHead>Date</TableHead><TableHead>Time</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead></TableRow>
                      </TableHeader>
                      <TableBody>
                        {myBookings.map(b => (
                          <TableRow key={b._id}>
                            <TableCell className="font-medium">Dr. {b.D_name}</TableCell>
                            <TableCell className="text-sm">
                              <span className="text-muted-foreground">{formatDate(b.Appointment_Date)}</span>
                              <span className="text-xs text-muted-foreground/60 ml-1.5">{b.Appointment_Day}</span>
                            </TableCell>
                            <TableCell><Badge variant="outline">{b.availableTime}</Badge></TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1.5">
                                <span className={cn("status-dot", b.isApproved ? "status-dot-approved" : "status-dot-pending")} />
                                <span className={cn("text-xs font-medium", b.isApproved ? "text-emerald-400" : "text-amber-400")}>
                                  {b.isApproved ? "Approved" : "Pending"}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-1.5">
                                {b.isApproved && !reviewedBookings.has(b._id) && (
                                  <Dialog>
                                    <DialogTrigger render={<Button size="sm" variant="ghost" onClick={() => setReviewBookingId(b._id)} className="h-7 px-2 text-xs" />}>
                                      <Star className="h-3.5 w-3.5 mr-1" /> Rate
                                    </DialogTrigger>
                                    <DialogContent>
                                      <DialogHeader><DialogTitle>Rate Dr. {b.D_name}</DialogTitle></DialogHeader>
                                      <div className="space-y-4 pt-4">
                                        <div>
                                          <label className="text-sm font-medium mb-2 block">Your Rating</label>
                                          <StarRating value={reviewRating} onChange={setReviewRating} />
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium mb-2 block">Comment (optional)</label>
                                          <Textarea placeholder="Share your experience..." value={reviewComment} onChange={e => setReviewComment(e.target.value)} maxLength={500} rows={3} />
                                          <p className="text-xs text-muted-foreground mt-1">{reviewComment.length}/500</p>
                                        </div>
                                        <Button onClick={submitReview} className="w-full">Submit Review</Button>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                )}
                                {b.isApproved && reviewedBookings.has(b._id) && (
                                  <Badge variant="secondary" className="text-xs"><CheckCircle2 className="h-3 w-3 mr-1" />Reviewed</Badge>
                                )}
                                {b.isApproved && prescribedBookings.has(b._id) && (
                                  <Dialog>
                                    <DialogTrigger render={<Button size="sm" variant="ghost" onClick={() => viewPrescription(b._id)} className="h-7 px-2 text-xs" />}>
                                      <Pill className="h-3.5 w-3.5 mr-1" /> Rx
                                    </DialogTrigger>
                                    <DialogContent className="max-w-lg">
                                      <DialogHeader><DialogTitle>Prescription from Dr. {b.D_name}</DialogTitle></DialogHeader>
                                      {viewingPrescription && (
                                        <div className="space-y-4 pt-2">
                                          <div>
                                            <h4 className="text-xs font-medium text-muted-foreground mb-1">Diagnosis</h4>
                                            <p className="text-sm">{viewingPrescription.diagnosis}</p>
                                          </div>
                                          {viewingPrescription.medications.length > 0 && (
                                            <div>
                                              <h4 className="text-xs font-medium text-muted-foreground mb-2">Medications</h4>
                                              <div className="space-y-2">
                                                {viewingPrescription.medications.map((med, i) => (
                                                  <div key={i} className="rounded-lg border p-3">
                                                    <p className="font-medium text-sm">{med.name}</p>
                                                    <div className="grid grid-cols-3 gap-2 mt-1.5 text-xs text-muted-foreground">
                                                      <span>Dosage: {med.dosage}</span><span>Freq: {med.frequency}</span><span>Duration: {med.duration}</span>
                                                    </div>
                                                  </div>
                                                ))}
                                              </div>
                                            </div>
                                          )}
                                          {viewingPrescription.notes && (
                                            <div>
                                              <h4 className="text-xs font-medium text-muted-foreground mb-1">Notes</h4>
                                              <p className="text-sm">{viewingPrescription.notes}</p>
                                            </div>
                                          )}
                                          <p className="text-xs text-muted-foreground">Prescribed on {formatDate(viewingPrescription.createdAt)}</p>
                                        </div>
                                      )}
                                    </DialogContent>
                                  </Dialog>
                                )}
                                <AlertDialog>
                                  <AlertDialogTrigger className={cn(buttonVariants({ size: "sm", variant: "ghost" }), "h-7 px-2 text-xs text-destructive hover:text-destructive")}>
                                    <Trash2 className="h-3.5 w-3.5" />
                                  </AlertDialogTrigger>
                                  <AlertDialogContent>
                                    <AlertDialogHeader><AlertDialogTitle>Delete Booking?</AlertDialogTitle><AlertDialogDescription>This cannot be undone.</AlertDialogDescription></AlertDialogHeader>
                                    <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => deleteBooking(b._id)}>Delete</AlertDialogAction></AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* ── Analytics tab ── */}
          <TabsContent value="analytics" className="space-y-4">
            {/* Key health metrics row */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Card className="shadow-card relative overflow-hidden" style={{ borderTop: "2px solid rgba(52,211,153,0.5)" }}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Total Spent</p>
                      <p className="text-3xl font-bold tabular-nums mt-2">₹{totalSpent.toLocaleString("en-IN")}</p>
                      <p className="text-xs text-muted-foreground mt-1">on consultations</p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 flex-shrink-0">
                      <Wallet className="h-5 w-5 text-emerald-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card relative overflow-hidden" style={{ borderTop: "2px solid rgba(13,148,136,0.5)" }}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-muted-foreground">Completion Rate</p>
                      <p className="text-3xl font-bold tabular-nums mt-2">{completionRate}%</p>
                      <div className="mt-2.5 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                        <div className="h-full rounded-full bg-primary transition-all duration-700"
                          style={{ width: `${completionRate}%` }} />
                      </div>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10 flex-shrink-0">
                      <Target className="h-5 w-5 text-primary" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card relative overflow-hidden" style={{ borderTop: "2px solid rgba(251,191,36,0.5)" }}>
                <CardContent className="p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground">Approval Rate</p>
                      <p className="text-3xl font-bold tabular-nums mt-2">{approvalRate}%</p>
                      <p className="text-xs text-muted-foreground mt-1">{stats?.totalAppointments ?? 0} total booked</p>
                    </div>
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-500/10 flex-shrink-0">
                      <CheckCircle2 className="h-5 w-5 text-amber-400" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Monthly activity chart */}
            <Card className="shadow-card">
              <CardHeader className="pb-3">
                <CardTitle className="text-base font-medium">Appointment Activity</CardTitle>
                <p className="text-xs text-muted-foreground">Monthly distribution of your appointments</p>
              </CardHeader>
              <CardContent>
                {monthlyActivity.length > 0 ? (
                  <div className="h-52">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={monthlyActivity}>
                        <defs>
                          <linearGradient id="actGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#0D9488" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                        <XAxis dataKey="month" fontSize={11} tick={{ fill: "var(--muted-foreground)" }} />
                        <YAxis fontSize={11} tick={{ fill: "var(--muted-foreground)" }} allowDecimals={false} />
                        <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)" }} />
                        <Area type="monotone" dataKey="count" stroke="#0D9488" fill="url(#actGrad)" strokeWidth={2} name="Appointments" dot={{ r: 3, fill: "#0D9488", strokeWidth: 0 }} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                ) : (
                  <div className="h-52 flex flex-col items-center justify-center gap-2">
                    <BarChart3 className="h-8 w-8 text-muted-foreground/30" />
                    <p className="text-sm text-muted-foreground">No appointment data yet</p>
                    <p className="text-xs text-muted-foreground/60">Book your first appointment to see activity</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Status breakdown + Doctors consulted */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <Card className="shadow-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium">Appointment Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {([
                      { label: "Completed", value: stats?.completedCount ?? 0, barColor: "bg-emerald-500", textColor: "text-emerald-400" },
                      { label: "Upcoming",  value: stats?.upcomingCount ?? 0,  barColor: "bg-blue-500",   textColor: "text-blue-400" },
                      { label: "Pending",   value: stats?.pendingCount ?? 0,   barColor: "bg-amber-500",  textColor: "text-amber-400" },
                    ] as const).map(item => {
                      const pct = (stats?.totalAppointments ?? 0) > 0
                        ? (item.value / (stats?.totalAppointments ?? 1)) * 100 : 0;
                      return (
                        <div key={item.label} className="flex items-center gap-3">
                          <span className="w-20 text-sm text-muted-foreground shrink-0">{item.label}</span>
                          <div className="flex-1 h-2 rounded-full bg-muted overflow-hidden">
                            <div className={cn("h-full rounded-full transition-all duration-700", item.barColor)}
                              style={{ width: `${pct}%` }} />
                          </div>
                          <span className={cn("text-sm font-bold tabular-nums w-5 text-right shrink-0", item.textColor)}>
                            {item.value}
                          </span>
                        </div>
                      );
                    })}
                    <div className="pt-2 border-t border-border">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>Total</span>
                        <span className="font-semibold text-foreground tabular-nums">{stats?.totalAppointments ?? 0}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card">
                <CardHeader className="pb-3">
                  <CardTitle className="text-base font-medium">Doctors Consulted</CardTitle>
                  <p className="text-xs text-muted-foreground">
                    {stats?.doctorsVisited ?? 0} unique specialist{(stats?.doctorsVisited ?? 0) !== 1 ? "s" : ""}
                  </p>
                </CardHeader>
                <CardContent>
                  {(stats?.doctorNames?.length ?? 0) > 0 ? (
                    <div className="space-y-2.5">
                      {(stats?.doctorNames ?? []).map((name: string, i: number) => (
                        <div key={name} className="flex items-center gap-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary flex-shrink-0">
                            {name.charAt(0).toUpperCase()}
                          </div>
                          <p className="flex-1 text-sm font-medium truncate">Dr. {name}</p>
                          <span className="text-xs text-muted-foreground/50 tabular-nums">#{i + 1}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-6 flex flex-col items-center gap-2">
                      <Users className="h-6 w-6 text-muted-foreground/30" />
                      <p className="text-sm text-muted-foreground">No consultations yet</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardShell>
  );
}
