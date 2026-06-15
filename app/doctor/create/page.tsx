"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Calendar } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function CreateSlotPage() {
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!date || !time) { toast.error("Date and time are required"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ Appointment_Date: date, availableTime: time }),
      });
      const data = await res.json();
      if (data.success) { toast.success("Slot created!"); router.push("/doctor"); }
      else { toast.error(data.message); }
    } catch { toast.error("Failed to create slot"); }
    finally { setLoading(false); }
  };

  const computedDay = date ? new Date(date + "T00:00:00").toLocaleDateString("en-US", { weekday: "long" }) : "";

  return (
    <DashboardShell>
    <div className="flex min-h-screen items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md border border-border">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground"><Calendar className="h-6 w-6" /></div>
          <CardTitle className="text-2xl font-medium">Create Appointment Slot</CardTitle>
          <CardDescription>Set up a new available time for patients</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="slot-date">Appointment Date</Label>
              <Input id="slot-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
              {computedDay && <p className="text-sm text-muted-foreground">Day: <strong>{computedDay}</strong></p>}
            </div>
            <div className="space-y-2">
              <Label htmlFor="slot-time">Available Time</Label>
              <Input id="slot-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} required />
            </div>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Creating..." : "Create Slot"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
    </DashboardShell>
  );
}
