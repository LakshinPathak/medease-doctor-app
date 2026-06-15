"use client";

import { useState, useEffect } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import { Pencil } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";

interface Slot { Appointment_id: string; Appointment_Date: string; Appointment_Day: string; availableTime: string; }

export default function UpdateSlotPage() {
  const { data: session } = useSession();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [selectedSlot, setSelectedSlot] = useState("");
  const [newDate, setNewDate] = useState("");
  const [newTime, setNewTime] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    if (!session?.user?.username) return;
    fetch(`/api/appointments?doctor=${session.user.username}`)
      .then((r) => r.json()).then(setSlots).catch(() => toast.error("Failed to fetch slots"));
  }, [session]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSlot) { toast.error("Select an appointment to update"); return; }
    if (!newDate && !newTime) { toast.error("Provide at least a new date or time"); return; }
    setLoading(true);
    try {
      const body: Record<string, string> = { Appointment_id: selectedSlot };
      if (newDate) body.Appointment_Date = newDate;
      if (newTime) body.availableTime = newTime;
      const res = await fetch("/api/appointments", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      const data = await res.json();
      if (data.success) { toast.success("Slot updated!"); router.push("/doctor"); }
      else { toast.error(data.message); }
    } catch { toast.error("Failed to update"); }
    finally { setLoading(false); }
  };

  const computedDay = newDate ? new Date(newDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long" }) : "";

  return (
    <DashboardShell>
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md border border-border">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><Pencil className="h-6 w-6" /></div>
          <CardTitle className="text-2xl font-medium">Update Appointment Slot</CardTitle>
          <CardDescription>Modify date or time of an existing slot</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Select Appointment</Label>
              <Select value={selectedSlot} onValueChange={(v) => setSelectedSlot(v ?? "")}>
                <SelectTrigger><SelectValue placeholder="Choose a slot to update" /></SelectTrigger>
                <SelectContent>
                  {slots.map((s) => (
                    <SelectItem key={s.Appointment_id} value={s.Appointment_id}>
                      {new Date(s.Appointment_Date).toLocaleDateString()} | {s.availableTime}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-date">New Date (optional)</Label>
              <Input id="new-date" type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
              {computedDay && <p className="text-sm text-muted-foreground">Day: <strong>{computedDay}</strong></p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-time">New Time (optional)</Label>
              <Input id="new-time" type="time" value={newTime} onChange={(e) => setNewTime(e.target.value)} />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Updating..." : "Update Slot"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
    </DashboardShell>
  );
}
