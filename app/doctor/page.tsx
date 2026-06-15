"use client";

import { useState, useEffect, useCallback } from "react";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  Calendar, Users, CheckCircle2, BarChart3, Star, Plus, Pencil,
  Trash2, Pill, Clock, X, IndianRupee, TrendingUp
} from "lucide-react";

interface Slot { _id: string; Appointment_id: string; Appointment_Date: string; Appointment_Day: string; availableTime: string; loggedInUser: string; }
interface Booking { _id: string; P_name: string; Appointment_id: string; Appointment_Date: string; availableTime: string; Appointment_Day: string; D_name: string; isApproved: boolean; }
interface Medication { name: string; dosage: string; frequency: string; duration: string; }
interface DoctorAnalytics {
  totalPatients: number;
  totalBookings: number;
  approvedBookings: number;
  approvalRate: number;
  popularTimes: { time: string; count: number }[];
  monthlyBookings: { month: string; count: number }[];
  avgRating: number;
  totalReviews: number;
}

const emptyMed = (): Medication => ({ name: "", dosage: "", frequency: "", duration: "" });

export default function DoctorDashboard() {
  const { data: session } = useSession();
  const username = session?.user?.username || "";
  const [mySlots, setMySlots] = useState<Slot[]>([]);
  const [patientBookings, setPatientBookings] = useState<Booking[]>([]);
  const [analytics, setAnalytics] = useState<DoctorAnalytics | null>(null);
  const [prescribedBookings, setPrescribedBookings] = useState<Set<string>>(new Set());

  const [rxBookingId, setRxBookingId] = useState("");
  const [rxDiagnosis, setRxDiagnosis] = useState("");
  const [rxMedications, setRxMedications] = useState<Medication[]>([emptyMed()]);
  const [rxNotes, setRxNotes] = useState("");

  const fetchSlots = useCallback(async () => {
    if (!username) return;
    try {
      const res = await fetch(`/api/appointments?doctor=${username}`);
      setMySlots(await res.json());
    } catch { toast.error("Failed to fetch slots"); }
  }, [username]);

  const fetchBookings = useCallback(async () => {
    if (!username) return;
    try {
      const res = await fetch(`/api/bookings?doctor=${username}`);
      setPatientBookings(await res.json());
    } catch { toast.error("Failed to fetch bookings"); }
  }, [username]);

  const fetchAnalytics = useCallback(async () => {
    if (!username) return;
    try {
      const res = await fetch("/api/analytics?role=doctor");
      setAnalytics(await res.json());
    } catch { /* silent */ }
  }, [username]);

  useEffect(() => { fetchSlots(); fetchBookings(); fetchAnalytics(); }, [fetchSlots, fetchBookings, fetchAnalytics]);

  useEffect(() => {
    if (patientBookings.length === 0) return;
    const checkRx = async () => {
      const prescribed = new Set<string>();
      const approved = patientBookings.filter((b) => b.isApproved);
      for (const b of approved) {
        try {
          const res = await fetch(`/api/prescriptions?bookingId=${b._id}`);
          const data = await res.json();
          if (data.prescription) prescribed.add(b._id);
        } catch { /* silent */ }
      }
      setPrescribedBookings(prescribed);
    };
    checkRx();
  }, [patientBookings]);

  const deleteSlot = async (id: string) => {
    try {
      const res = await fetch("/api/appointments", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ Appointment_id: id }) });
      const data = await res.json();
      if (data.success) { toast.success("Slot deleted!"); fetchSlots(); } else { toast.error(data.message); }
    } catch { toast.error("Failed to delete"); }
  };

  const approveBooking = async (bookingId: string) => {
    try {
      const res = await fetch("/api/bookings", { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId }) });
      const data = await res.json();
      if (data.success) { toast.success("Appointment approved! Email sent to patient."); fetchBookings(); fetchAnalytics(); } else { toast.error(data.message); }
    } catch { toast.error("Failed to approve"); }
  };

  const deleteBooking = async (id: string) => {
    try {
      const res = await fetch("/api/bookings", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId: id }) });
      const data = await res.json();
      if (data.success) { toast.success("Booking deleted!"); fetchBookings(); } else { toast.error(data.message); }
    } catch { toast.error("Failed to delete"); }
  };

  const addMedication = () => setRxMedications([...rxMedications, emptyMed()]);
  const removeMedication = (idx: number) => setRxMedications(rxMedications.filter((_, i) => i !== idx));
  const updateMedication = (idx: number, field: keyof Medication, value: string) => {
    const updated = [...rxMedications];
    updated[idx] = { ...updated[idx], [field]: value };
    setRxMedications(updated);
  };

  const submitPrescription = async () => {
    if (!rxBookingId || !rxDiagnosis.trim()) { toast.error("Diagnosis is required"); return; }
    const validMeds = rxMedications.filter((m) => m.name.trim());
    try {
      const res = await fetch("/api/prescriptions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ bookingId: rxBookingId, diagnosis: rxDiagnosis, medications: validMeds, notes: rxNotes }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Prescription created!");
        setPrescribedBookings(new Set([...prescribedBookings, rxBookingId]));
        setRxBookingId(""); setRxDiagnosis(""); setRxMedications([emptyMed()]); setRxNotes("");
      } else { toast.error(data.message); }
    } catch { toast.error("Failed to create prescription"); }
  };

  const formatDate = (d: string) => new Date(d).toLocaleDateString("en-IN", { year: "numeric", month: "short", day: "numeric" });
  const pendingCount = patientBookings.filter(b => !b.isApproved).length;
  const totalRevenue = (analytics?.approvedBookings ?? 0) * 500;
  const revenueData = (analytics?.monthlyBookings ?? []).map(m => ({ month: m.month, bookings: m.count, revenue: m.count * 500 }));

  return (
    <DashboardShell>
    <div className="px-4 py-6 sm:px-6 space-y-6">

      {/* ── Premium header ── */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card px-6 py-5">
        <div aria-hidden className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(45,212,191,0.12), transparent)" }} />
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Doctor Dashboard</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-0.5">
              Dr. {username.replace(/^dr[_.\s]/i, "").replace(/_/g, " ").replace(/\b\w/g, c => c.toUpperCase())}
            </h1>
            <div className="flex items-center gap-2.5 mt-2.5">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground bg-secondary px-2.5 py-1 rounded-full">
                <Calendar className="h-3 w-3" /> {mySlots.length} slots
              </span>
              {pendingCount > 0 && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 bg-amber-500/10 px-2.5 py-1 rounded-full">
                  <Clock className="h-3 w-3" /> {pendingCount} pending
                </span>
              )}
            </div>
          </div>
          <div className="flex gap-2 shrink-0">
            <Link href="/doctor/create" className={cn(buttonVariants({ size: "sm" }), "gap-1.5")}>
              <Plus className="h-3.5 w-3.5" /> New Slot
            </Link>
            <Link href="/doctor/update" className={cn(buttonVariants({ size: "sm", variant: "outline" }), "gap-1.5")}>
              <Pencil className="h-3.5 w-3.5" /> Update
            </Link>
          </div>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {([
          { label: "Total Patients", value: analytics?.totalPatients ?? 0,                                         icon: Users,        iconColor: "text-primary",     iconBg: "bg-primary/10",    hex: "#0D9488" },
          { label: "Bookings",       value: analytics?.totalBookings ?? 0,                                         icon: Calendar,     iconColor: "text-blue-400",    iconBg: "bg-blue-500/10",   hex: "#60a5fa" },
          { label: "Approved",       value: analytics?.approvedBookings ?? 0,                                      icon: CheckCircle2, iconColor: "text-emerald-400", iconBg: "bg-emerald-500/10",hex: "#34d399" },
          { label: "Avg Rating",     value: analytics?.avgRating ? `${analytics.avgRating.toFixed(1)}★` : "N/A",  icon: Star,         iconColor: "text-amber-400",   iconBg: "bg-amber-500/10",  hex: "#fbbf24" },
        ] as const).map((stat) => (
          <Card key={stat.label} className="card-interactive shadow-card group relative overflow-hidden"
            style={{ borderTop: `2px solid ${stat.hex}50` }}>
            <CardContent className="p-4 sm:p-5">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                  <div className="text-2xl font-bold tabular-nums leading-none mt-2">{stat.value}</div>
                </div>
                <div className={cn("flex h-10 w-10 items-center justify-center rounded-xl transition-transform group-hover:scale-110", stat.iconBg)}>
                  <stat.icon className={cn("h-5 w-5", stat.iconColor)} />
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="slots" className="space-y-4">
        <TabsList className="grid w-full max-w-lg grid-cols-3">
          <TabsTrigger value="slots" className="gap-1.5">
            <Calendar className="h-3.5 w-3.5" /> Slots ({mySlots.length})
          </TabsTrigger>
          <TabsTrigger value="bookings" className="gap-1.5">
            <Users className="h-3.5 w-3.5" /> Bookings ({patientBookings.length})
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-1.5">
            <BarChart3 className="h-3.5 w-3.5" /> Analytics
          </TabsTrigger>
        </TabsList>

        {/* ── Slots Tab ── */}
        <TabsContent value="slots">
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium">Appointment Slots</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {mySlots.length === 0 ? (
                <div className="py-12 text-center">
                  <Calendar className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No slots created yet</p>
                  <Link href="/doctor/create" className={cn(buttonVariants({ size: "sm" }), "mt-3")}>Create First Slot</Link>
                </div>
              ) : (
                <div className="dashboard-table">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>ID</TableHead><TableHead>Date</TableHead><TableHead>Day</TableHead><TableHead>Time</TableHead><TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {mySlots.map((slot) => (
                      <TableRow key={slot.Appointment_id}>
                        <TableCell className="font-mono text-xs text-muted-foreground">{slot.Appointment_id.substring(0, 8)}...</TableCell>
                        <TableCell className="font-medium">{formatDate(slot.Appointment_Date)}</TableCell>
                        <TableCell className="text-muted-foreground">{slot.Appointment_Day}</TableCell>
                        <TableCell><span className="inline-flex items-center gap-1 rounded-md bg-primary/10 text-primary px-2.5 py-1 text-sm font-medium">{slot.availableTime}</span></TableCell>
                        <TableCell>
                          <AlertDialog>
                            <AlertDialogTrigger className={cn(buttonVariants({ size: "sm", variant: "ghost" }), "text-destructive hover:text-destructive h-7 px-2")}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader><AlertDialogTitle>Delete this slot?</AlertDialogTitle><AlertDialogDescription>This will permanently remove this appointment slot.</AlertDialogDescription></AlertDialogHeader>
                              <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => deleteSlot(slot.Appointment_id)}>Delete</AlertDialogAction></AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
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

        {/* ── Bookings Tab ── */}
        <TabsContent value="bookings">
          <Card className="shadow-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium">Patient Bookings</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              {patientBookings.length === 0 ? (
                <div className="py-12 text-center">
                  <Users className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No patients have booked yet</p>
                </div>
              ) : (
                <div className="dashboard-table">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead><TableHead>Date</TableHead><TableHead>Time</TableHead><TableHead>Status</TableHead><TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {patientBookings.map((b) => (
                      <TableRow key={b._id}>
                        <TableCell className="font-medium">{b.P_name}</TableCell>
                        <TableCell>
                          <span className="text-sm">{formatDate(b.Appointment_Date)}</span>
                          <span className="text-xs text-muted-foreground ml-1.5">{b.Appointment_Day}</span>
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
                            <Button size="sm" onClick={() => approveBooking(b._id)} disabled={b.isApproved}
                              variant={b.isApproved ? "secondary" : "default"} className="h-7 px-2 text-xs">
                              <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                              {b.isApproved ? "Done" : "Approve"}
                            </Button>

                            {b.isApproved && !prescribedBookings.has(b._id) && (
                              <Dialog>
                                <DialogTrigger render={<Button size="sm" variant="outline" onClick={() => setRxBookingId(b._id)} className="h-7 px-2 text-xs" />}>
                                  <Pill className="h-3.5 w-3.5 mr-1" /> Rx
                                </DialogTrigger>
                                <DialogContent className="max-w-lg max-h-[85vh] overflow-y-auto">
                                  <DialogHeader><DialogTitle>Prescribe for {b.P_name}</DialogTitle></DialogHeader>
                                  <div className="space-y-4 pt-2">
                                    <div>
                                      <label className="text-sm font-medium mb-1 block">Diagnosis *</label>
                                      <Textarea placeholder="Enter diagnosis..." value={rxDiagnosis} onChange={(e) => setRxDiagnosis(e.target.value)} rows={2} />
                                    </div>
                                    <div>
                                      <div className="flex items-center justify-between mb-2">
                                        <label className="text-sm font-medium">Medications</label>
                                        <Button size="sm" variant="outline" onClick={addMedication} className="h-7 text-xs">
                                          <Plus className="h-3 w-3 mr-1" /> Add
                                        </Button>
                                      </div>
                                      <div className="space-y-3">
                                        {rxMedications.map((med, i) => (
                                          <div key={i} className="rounded-lg border p-3 space-y-2">
                                            <div className="flex gap-2">
                                              <Input placeholder="Medicine name" value={med.name} onChange={(e) => updateMedication(i, "name", e.target.value)} />
                                              {rxMedications.length > 1 && (
                                                <Button size="sm" variant="ghost" onClick={() => removeMedication(i)} className="text-destructive shrink-0 h-9 w-9 p-0">
                                                  <X className="h-3.5 w-3.5" />
                                                </Button>
                                              )}
                                            </div>
                                            <div className="grid grid-cols-3 gap-2">
                                              <Input placeholder="Dosage" value={med.dosage} onChange={(e) => updateMedication(i, "dosage", e.target.value)} />
                                              <Input placeholder="Frequency" value={med.frequency} onChange={(e) => updateMedication(i, "frequency", e.target.value)} />
                                              <Input placeholder="Duration" value={med.duration} onChange={(e) => updateMedication(i, "duration", e.target.value)} />
                                            </div>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                    <div>
                                      <label className="text-sm font-medium mb-1 block">Additional Notes</label>
                                      <Textarea placeholder="Extra instructions..." value={rxNotes} onChange={(e) => setRxNotes(e.target.value)} rows={2} />
                                    </div>
                                    <Button onClick={submitPrescription} className="w-full">Create Prescription</Button>
                                  </div>
                                </DialogContent>
                              </Dialog>
                            )}
                            {b.isApproved && prescribedBookings.has(b._id) && (
                              <Badge variant="secondary" className="text-xs"><CheckCircle2 className="h-3 w-3 mr-1" />Rx Done</Badge>
                            )}

                            <AlertDialog>
                              <AlertDialogTrigger className={cn(buttonVariants({ size: "sm", variant: "ghost" }), "h-7 px-2 text-xs text-destructive hover:text-destructive")}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader><AlertDialogTitle>Delete booking?</AlertDialogTitle><AlertDialogDescription>This will remove the patient&apos;s booking.</AlertDialogDescription></AlertDialogHeader>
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

        {/* ── Analytics Tab ── */}
        <TabsContent value="analytics">
          {analytics ? (
            <div className="space-y-4">
              {/* Key analytics metrics */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {([
                  { label: "Total Patients", value: analytics.totalPatients,                                     icon: Users,        iconColor: "text-primary",     iconBg: "bg-primary/10",    hex: "#0D9488" },
                  { label: "Approval Rate",  value: `${analytics.approvalRate}%`,                               icon: CheckCircle2, iconColor: "text-emerald-400", iconBg: "bg-emerald-500/10",hex: "#34d399" },
                  { label: "Avg Rating",     value: analytics.avgRating ? analytics.avgRating.toFixed(1) : "—", icon: Star,         iconColor: "text-amber-400",   iconBg: "bg-amber-500/10",  hex: "#fbbf24" },
                  { label: "Est. Revenue",   value: `₹${totalRevenue.toLocaleString("en-IN")}`,                  icon: IndianRupee,  iconColor: "text-violet-400",  iconBg: "bg-violet-500/10", hex: "#a78bfa" },
                ] as const).map((stat) => (
                  <Card key={stat.label} className="shadow-card relative overflow-hidden" style={{ borderTop: `2px solid ${stat.hex}50` }}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                          <div className="text-xl font-bold tabular-nums leading-none mt-2">{stat.value}</div>
                        </div>
                        <div className={cn("flex h-9 w-9 items-center justify-center rounded-lg flex-shrink-0", stat.iconBg)}>
                          <stat.icon className={cn("h-4 w-4", stat.iconColor)} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Approval ring + Rating + Revenue row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {/* SVG approval ring */}
                <Card className="shadow-card">
                  <CardContent className="p-5 flex items-center gap-5">
                    <div className="relative flex-shrink-0">
                      <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
                        <circle cx="18" cy="18" r="15.9" fill="none" strokeWidth="2.5" className="stroke-muted" />
                        <circle cx="18" cy="18" r="15.9" fill="none" strokeWidth="2.5"
                          stroke="#34d399"
                          strokeDasharray={`${analytics.approvalRate} 100`}
                          strokeLinecap="round" />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold rotate-90">
                        {analytics.approvalRate}%
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Approval Rate</p>
                      <p className="text-xs text-muted-foreground mt-1">
                        {analytics.approvedBookings} of {analytics.totalBookings} approved
                      </p>
                      <div className="mt-2 flex items-center gap-1 text-xs text-emerald-400 font-medium">
                        <TrendingUp className="h-3.5 w-3.5" />
                        {analytics.approvalRate >= 80 ? "Excellent" : analytics.approvalRate >= 60 ? "Good" : "Needs attention"}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Patient satisfaction */}
                <Card className="shadow-card">
                  <CardContent className="p-5">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Patient Satisfaction</p>
                    <div className="flex items-end gap-2 mt-2">
                      <span className="text-4xl font-bold tabular-nums text-amber-400">
                        {analytics.avgRating ? analytics.avgRating.toFixed(1) : "—"}
                      </span>
                      <span className="text-sm text-muted-foreground mb-1">/ 5.0</span>
                    </div>
                    <div className="flex items-center gap-0.5 mt-2">
                      {[1,2,3,4,5].map(s => (
                        <span key={s} className={`text-base ${s <= Math.round(analytics.avgRating) ? "text-amber-400" : "text-muted-foreground/30"}`}>★</span>
                      ))}
                    </div>
                    <p className="text-xs text-muted-foreground mt-1.5">
                      Based on {analytics.totalReviews} review{analytics.totalReviews !== 1 ? "s" : ""}
                    </p>
                  </CardContent>
                </Card>

                {/* Revenue estimate */}
                <Card className="shadow-card relative overflow-hidden" style={{ borderTop: "2px solid rgba(167,139,250,0.5)" }}>
                  <CardContent className="p-5">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Est. Revenue</p>
                    <p className="text-3xl font-bold tabular-nums mt-2">₹{totalRevenue.toLocaleString("en-IN")}</p>
                    <p className="text-xs text-muted-foreground mt-1">from {analytics.approvedBookings} consultations</p>
                    <div className="mt-2 flex items-center gap-1 text-xs text-violet-400 font-medium">
                      <IndianRupee className="h-3 w-3" /> ₹500 per consultation
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Monthly trend chart */}
              {revenueData.length > 0 && (
                <Card className="shadow-card">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-medium">Monthly Booking Trend</CardTitle>
                    <p className="text-xs text-muted-foreground">Appointment volume over the last 6 months</p>
                  </CardHeader>
                  <CardContent>
                    <div className="h-52">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={revenueData}>
                          <defs>
                            <linearGradient id="drBookGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#0D9488" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                          <XAxis dataKey="month" fontSize={11} tick={{ fill: "var(--muted-foreground)" }} />
                          <YAxis fontSize={11} tick={{ fill: "var(--muted-foreground)" }} allowDecimals={false} />
                          <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)" }} />
                          <Area type="monotone" dataKey="bookings" stroke="#0D9488" fill="url(#drBookGrad)" strokeWidth={2} name="Bookings" dot={{ r: 3, fill: "#0D9488", strokeWidth: 0 }} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Popular Times + Bar chart */}
              {analytics.popularTimes.length > 0 && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Card className="shadow-card">
                    <CardHeader className="pb-3"><CardTitle className="text-base font-medium">Popular Time Slots</CardTitle></CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {analytics.popularTimes.map((t) => (
                          <div key={t.time} className="flex items-center gap-3">
                            <div className="flex items-center gap-1.5 w-20 shrink-0">
                              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
                              <span className="text-sm font-medium">{t.time}</span>
                            </div>
                            <div className="flex-1 h-2.5 bg-muted rounded-full overflow-hidden">
                              <div className="h-full bg-primary/80 rounded-full transition-all duration-700"
                                style={{ width: `${(t.count / analytics.popularTimes[0].count) * 100}%` }} />
                            </div>
                            <span className="text-xs text-muted-foreground tabular-nums w-6 text-right">{t.count}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  {analytics.monthlyBookings.length > 0 && (
                    <Card className="shadow-card">
                      <CardHeader className="pb-3"><CardTitle className="text-base font-medium">Booking Volume</CardTitle></CardHeader>
                      <CardContent>
                        <div className="h-[156px]">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={analytics.monthlyBookings}>
                              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                              <XAxis dataKey="month" fontSize={10} tick={{ fill: "var(--muted-foreground)" }} />
                              <YAxis fontSize={10} tick={{ fill: "var(--muted-foreground)" }} />
                              <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)" }} />
                              <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} name="Bookings" />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}
            </div>
          ) : (
            <Card className="shadow-card">
              <CardContent className="py-12 text-center">
                <BarChart3 className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
                <p className="text-sm text-muted-foreground">Loading analytics...</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
    </DashboardShell>
  );
}
