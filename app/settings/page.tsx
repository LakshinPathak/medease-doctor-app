"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Settings, Mail, Lock, User, Shield } from "lucide-react";
import { DashboardShell } from "@/components/layout/dashboard-shell";

export default function SettingsPage() {
  const { data: session } = useSession();
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail && !newPassword) { toast.error("Provide at least one field to update"); return; }
    if (newPassword && newPassword !== confirmPassword) { toast.error("Passwords do not match"); return; }
    setLoading(true);
    try {
      const res = await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ newEmail: newEmail || undefined, newPassword: newPassword || undefined }),
      });
      const data = await res.json();
      if (data.success) {
        toast.success("Settings updated!");
        const role = session?.user?.role;
        router.push(role === "doctor" ? "/doctor" : role === "admin" ? "/admin" : "/dashboard");
      } else { toast.error(data.message); }
    } catch { toast.error("Failed to update settings"); }
    finally { setLoading(false); }
  };

  const roleLabel = session?.user?.role === "doctor" ? "Doctor" : session?.user?.role === "admin" ? "Admin" : "Patient";

  return (
    <DashboardShell>
    <div className="mx-auto max-w-2xl px-4 py-8 space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
          <Settings className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="text-xl font-semibold tracking-tight">Account Settings</h1>
          <p className="text-sm text-muted-foreground">Manage your account preferences</p>
        </div>
      </div>

      {/* Current Account Info */}
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">Current Account</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-muted-foreground">
              <User className="h-4 w-4" /> Username
            </span>
            <span className="font-medium">{session?.user?.username}</span>
          </div>
          <div className="flex items-center justify-between text-sm">
            <span className="flex items-center gap-2 text-muted-foreground">
              <Shield className="h-4 w-4" /> Role
            </span>
            <span className="font-medium capitalize">{roleLabel}</span>
          </div>
        </CardContent>
      </Card>

      {/* Update Form */}
      <Card className="shadow-card">
        <CardHeader className="pb-3">
          <CardTitle className="text-base font-medium">Update Credentials</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="set-email" className="text-sm font-medium flex items-center gap-2">
                <Mail className="h-3.5 w-3.5 text-muted-foreground" /> New Email
              </Label>
              <Input id="set-email" type="email" placeholder="new@email.com" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-pass" className="text-sm font-medium flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-muted-foreground" /> New Password
              </Label>
              <Input id="set-pass" type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="h-11 rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="set-confirm" className="text-sm font-medium flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 text-muted-foreground" /> Confirm Password
              </Label>
              <Input id="set-confirm" type="password" placeholder="Confirm new password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="h-11 rounded-xl" />
            </div>
            <Button type="submit" className="w-full h-11 rounded-xl font-semibold" disabled={loading}>
              {loading ? (
                <span className="flex items-center gap-2">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  Saving...
                </span>
              ) : (
                "Save Changes"
              )}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
    </DashboardShell>
  );
}
