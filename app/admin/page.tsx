"use client";

import { useState, useEffect } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { AreaChart, Area, BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";
import { DashboardShell } from "@/components/layout/dashboard-shell";
import {
  Users, Shield, BarChart3, IndianRupee, Calendar, CheckCircle2,
  Pencil, Trash2, Stethoscope, TrendingUp, Activity
} from "lucide-react";

interface User { _id: string; username: string; email: string; isAdmin: boolean; isDoctor: boolean; Dr_type: string; }
interface AdminAnalytics {
  totalUsers: number;
  totalDoctors: number;
  totalPatients: number;
  totalBookings: number;
  approvedBookings: number;
  totalRevenue: number;
  userGrowth: { month: string; count: number }[];
  doctorUtilization: { doctor: string; bookings: number; approved: number }[];
  monthlyBookings: { month: string; bookings: number; revenue: number }[];
}

export default function AdminDashboard() {
  const [users, setUsers] = useState<User[]>([]);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);

  const fetchUsers = async () => {
    try {
      const res = await fetch("/api/admin/users");
      setUsers(await res.json());
    } catch { toast.error("Failed to fetch users"); }
  };

  const fetchAnalytics = async () => {
    try {
      const res = await fetch("/api/analytics/admin");
      if (res.ok) setAnalytics(await res.json());
    } catch { /* silent */ }
  };

  useEffect(() => { fetchUsers(); fetchAnalytics(); }, []);

  const deleteUser = async (user: User) => {
    try {
      const res = await fetch("/api/admin/users", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ userId: user._id, username: user.username }) });
      const data = await res.json();
      if (data.success) { toast.success("User deleted!"); fetchUsers(); fetchAnalytics(); }
      else { toast.error(data.message); }
    } catch { toast.error("Failed to delete"); }
  };

  const updateUser = async () => {
    if (!editUser) return;
    if (!newEmail && !newPassword) { toast.error("Provide email or password"); return; }
    try {
      const res = await fetch("/api/admin/users", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: editUser.username, newEmail: newEmail || undefined, newPassword: newPassword || undefined }) });
      const data = await res.json();
      if (data.success) { toast.success("User updated!"); setEditUser(null); setNewEmail(""); setNewPassword(""); fetchUsers(); }
      else { toast.error(data.message); }
    } catch { toast.error("Failed to update"); }
  };

  const getRoleBadge = (user: User) => {
    if (user.isAdmin) return (
      <Badge variant="outline" className="bg-red-500/10 text-red-400 border-red-500/25">
        <Shield className="h-3 w-3 mr-1" />Admin
      </Badge>
    );
    if (user.isDoctor) return (
      <Badge variant="outline" className="bg-primary/10 text-primary border-primary/25">
        <Stethoscope className="h-3 w-3 mr-1" />Doctor
      </Badge>
    );
    return (
      <Badge variant="outline" className="bg-blue-500/10 text-blue-400 border-blue-500/25">
        <Users className="h-3 w-3 mr-1" />Patient
      </Badge>
    );
  };

  const conversionRate = analytics && analytics.totalBookings > 0
    ? Math.round((analytics.approvedBookings / analytics.totalBookings) * 100) : 0;
  const avgBookingsPerDoctor = analytics && analytics.totalDoctors > 0
    ? (analytics.totalBookings / analytics.totalDoctors).toFixed(1) : "0";
  const revenueData = (analytics?.monthlyBookings ?? []).map(m => ({
    month: m.month,
    bookings: m.bookings,
    revenue: m.revenue,
  }));

  return (
    <DashboardShell>
    <div className="px-4 py-6 sm:px-6 space-y-6">

      {/* ── Premium header ── */}
      <div className="relative overflow-hidden rounded-2xl border border-border bg-card px-6 py-5">
        <div aria-hidden className="pointer-events-none absolute -right-6 -top-6 h-28 w-28 rounded-full"
          style={{ background: "radial-gradient(circle, rgba(239,68,68,0.10), transparent)" }} />
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Administration</p>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight mt-0.5">Admin Dashboard</h1>
            <p className="text-sm text-muted-foreground mt-1">Manage users, view analytics, and track platform health</p>
          </div>
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/10 flex-shrink-0">
            <Shield className="h-6 w-6 text-red-400" />
          </div>
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {([
          { label: "Total Users",  value: analytics?.totalUsers ?? users.length,                                                                 icon: Users,       iconColor: "text-primary",     iconBg: "bg-primary/10",    hex: "#0D9488" },
          { label: "Doctors",      value: analytics?.totalDoctors ?? 0,                                                                          icon: Stethoscope, iconColor: "text-blue-400",    iconBg: "bg-blue-500/10",   hex: "#60a5fa" },
          { label: "Bookings",     value: analytics?.totalBookings ?? 0,                                                                         icon: Calendar,    iconColor: "text-emerald-400", iconBg: "bg-emerald-500/10",hex: "#34d399" },
          { label: "Revenue",      value: analytics?.totalRevenue ? `₹${(analytics.totalRevenue / 1000).toFixed(1)}k` : "₹0", icon: IndianRupee,iconColor: "text-amber-400",   iconBg: "bg-amber-500/10",  hex: "#fbbf24" },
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

      <Tabs defaultValue="users" className="space-y-4">
        <TabsList className="grid w-full max-w-md grid-cols-2">
          <TabsTrigger value="users" className="gap-1.5">
            <Users className="h-3.5 w-3.5" /> Users ({users.length})
          </TabsTrigger>
          <TabsTrigger value="analytics" className="gap-1.5">
            <BarChart3 className="h-3.5 w-3.5" /> Analytics
          </TabsTrigger>
        </TabsList>

        {/* ── Users Tab ── */}
        <TabsContent value="users">
          {/* User breakdown mini cards */}
          <div className="grid grid-cols-3 gap-3 mb-4">
            {([
              { label: "Total Users",  value: users.length,                                 icon: Users,       iconColor: "text-primary",   hex: "#0D9488" },
              { label: "Doctors",      value: users.filter(u => u.isDoctor).length,          icon: Stethoscope, iconColor: "text-emerald-400",hex: "#34d399" },
              { label: "Patients",     value: users.filter(u => !u.isDoctor && !u.isAdmin).length, icon: Users, iconColor: "text-blue-400", hex: "#60a5fa" },
            ] as const).map((stat) => (
              <Card key={stat.label} className="shadow-card relative overflow-hidden" style={{ borderTop: `2px solid ${stat.hex}50` }}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted flex-shrink-0">
                      <stat.icon className={cn("h-4 w-4", stat.iconColor)} />
                    </div>
                    <div>
                      <div className="text-xl font-semibold tabular-nums leading-none">{stat.value}</div>
                      <p className="text-xs text-muted-foreground mt-1">{stat.label}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="shadow-card">
            <CardHeader className="pb-3"><CardTitle className="text-base font-medium">All Users</CardTitle></CardHeader>
            <CardContent className="p-0">
              {users.length === 0 ? (
                <div className="py-12 text-center">
                  <Users className="h-8 w-8 text-muted-foreground/40 mx-auto mb-3" />
                  <p className="text-sm text-muted-foreground">No users found</p>
                </div>
              ) : (
                <div className="dashboard-table">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Username</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Role</TableHead>
                      <TableHead>Specialization</TableHead>
                      <TableHead />
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((user) => (
                      <TableRow key={user._id}>
                        <TableCell className="font-medium">{user.username}</TableCell>
                        <TableCell className="text-sm text-muted-foreground">{user.email}</TableCell>
                        <TableCell>{getRoleBadge(user)}</TableCell>
                        <TableCell>{user.Dr_type ? <Badge variant="outline">{user.Dr_type.replace("_", " ")}</Badge> : <span className="text-muted-foreground">—</span>}</TableCell>
                        <TableCell>
                          <div className="flex gap-1.5">
                            <Dialog>
                              <DialogTrigger className={cn(buttonVariants({ size: "sm", variant: "ghost" }), "h-7 px-2")} onClick={() => { setEditUser(user); setNewEmail(user.email); setNewPassword(""); }}>
                                <Pencil className="h-3.5 w-3.5" />
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader><DialogTitle>Update {editUser?.username}</DialogTitle></DialogHeader>
                                <div className="space-y-4 pt-4">
                                  <div className="space-y-2"><Label>New Email</Label><Input value={newEmail} onChange={(e) => setNewEmail(e.target.value)} /></div>
                                  <div className="space-y-2"><Label>New Password</Label><Input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Leave blank to keep" /></div>
                                  <Button onClick={updateUser} className="w-full">Update User</Button>
                                </div>
                              </DialogContent>
                            </Dialog>
                            <AlertDialog>
                              <AlertDialogTrigger className={cn(buttonVariants({ size: "sm", variant: "ghost" }), "h-7 px-2 text-destructive hover:text-destructive")}>
                                <Trash2 className="h-3.5 w-3.5" />
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader><AlertDialogTitle>Delete {user.username}?</AlertDialogTitle><AlertDialogDescription>This will delete the user and all their appointments/bookings.</AlertDialogDescription></AlertDialogHeader>
                                <AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => deleteUser(user)}>Delete</AlertDialogAction></AlertDialogFooter>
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
              {/* Primary analytics stat cards */}
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {([
                  { label: "Total Revenue",  value: `₹${analytics.totalRevenue.toLocaleString("en-IN")}`, icon: IndianRupee,  iconColor: "text-emerald-400", iconBg: "bg-emerald-500/10",hex: "#34d399" },
                  { label: "Total Bookings", value: analytics.totalBookings,                                icon: Calendar,     iconColor: "text-primary",     iconBg: "bg-primary/10",    hex: "#0D9488" },
                  { label: "Approved",       value: analytics.approvedBookings,                             icon: CheckCircle2, iconColor: "text-blue-400",    iconBg: "bg-blue-500/10",   hex: "#60a5fa" },
                  { label: "Total Users",    value: analytics.totalUsers,                                   icon: Users,        iconColor: "text-violet-400",  iconBg: "bg-violet-500/10", hex: "#a78bfa" },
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

              {/* Platform health row */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                {/* Conversion rate ring */}
                <Card className="shadow-card">
                  <CardContent className="p-5 flex items-center gap-5">
                    <div className="relative flex-shrink-0">
                      <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
                        <circle cx="18" cy="18" r="15.9" fill="none" strokeWidth="2.5" className="stroke-muted" />
                        <circle cx="18" cy="18" r="15.9" fill="none" strokeWidth="2.5"
                          stroke="#0D9488"
                          strokeDasharray={`${conversionRate} 100`}
                          strokeLinecap="round" />
                      </svg>
                      <span className="absolute inset-0 flex items-center justify-center text-sm font-bold rotate-90">
                        {conversionRate}%
                      </span>
                    </div>
                    <div>
                      <p className="text-sm font-semibold">Conversion Rate</p>
                      <p className="text-xs text-muted-foreground mt-1">Bookings approved</p>
                      <div className="mt-2 flex items-center gap-1 text-xs text-primary font-medium">
                        <TrendingUp className="h-3.5 w-3.5" />
                        {conversionRate >= 75 ? "Excellent" : conversionRate >= 50 ? "Good" : "Improving"}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Avg bookings per doctor */}
                <Card className="shadow-card" style={{ borderTop: "2px solid rgba(96,165,250,0.5)" }}>
                  <CardContent className="p-5">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Avg Bookings/Doctor</p>
                    <p className="text-4xl font-bold tabular-nums mt-2">{avgBookingsPerDoctor}</p>
                    <p className="text-xs text-muted-foreground mt-1">across {analytics.totalDoctors} doctors</p>
                    <div className="mt-2 flex items-center gap-1 text-xs text-blue-400 font-medium">
                      <Activity className="h-3.5 w-3.5" /> Platform utilization
                    </div>
                  </CardContent>
                </Card>

                {/* Platform patients */}
                <Card className="shadow-card" style={{ borderTop: "2px solid rgba(167,139,250,0.5)" }}>
                  <CardContent className="p-5">
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Patients</p>
                    <p className="text-4xl font-bold tabular-nums mt-2">{analytics.totalPatients}</p>
                    <p className="text-xs text-muted-foreground mt-1">registered on platform</p>
                    <div className="mt-3 h-1.5 w-full rounded-full bg-muted overflow-hidden">
                      <div className="h-full rounded-full bg-violet-500 transition-all"
                        style={{ width: `${analytics.totalUsers > 0 ? (analytics.totalPatients / analytics.totalUsers) * 100 : 0}%` }} />
                    </div>
                    <p className="text-[10px] text-muted-foreground mt-1">
                      {analytics.totalUsers > 0 ? Math.round((analytics.totalPatients / analytics.totalUsers) * 100) : 0}% of total users
                    </p>
                  </CardContent>
                </Card>
              </div>

              {/* Revenue area chart */}
              {revenueData.length > 0 && (
                <Card className="shadow-card">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-medium">Revenue &amp; Bookings Trend</CardTitle>
                    <p className="text-xs text-muted-foreground">Monthly platform performance over the last 6 months</p>
                  </CardHeader>
                  <CardContent>
                    <div className="h-56">
                      <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={revenueData}>
                          <defs>
                            <linearGradient id="adminRevGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#0D9488" stopOpacity={0.3} />
                              <stop offset="95%" stopColor="#0D9488" stopOpacity={0} />
                            </linearGradient>
                            <linearGradient id="adminBkGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#a78bfa" stopOpacity={0.2} />
                              <stop offset="95%" stopColor="#a78bfa" stopOpacity={0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                          <XAxis dataKey="month" fontSize={11} tick={{ fill: "var(--muted-foreground)" }} />
                          <YAxis fontSize={11} tick={{ fill: "var(--muted-foreground)" }} />
                          <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)" }} />
                          <Area type="monotone" dataKey="revenue" stroke="#0D9488" fill="url(#adminRevGrad)" strokeWidth={2} name="Revenue (₹)" dot={{ r: 2, fill: "#0D9488", strokeWidth: 0 }} />
                          <Area type="monotone" dataKey="bookings" stroke="#a78bfa" fill="url(#adminBkGrad)" strokeWidth={2} name="Bookings" dot={{ r: 2, fill: "#a78bfa", strokeWidth: 0 }} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* User Growth + Doctor Utilization */}
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {analytics.userGrowth.length > 0 && (
                  <Card className="shadow-card">
                    <CardHeader className="pb-3"><CardTitle className="text-base font-medium">User Growth</CardTitle></CardHeader>
                    <CardContent>
                      <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <LineChart data={analytics.userGrowth}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                            <XAxis dataKey="month" fontSize={11} tick={{ fill: "var(--muted-foreground)" }} />
                            <YAxis fontSize={11} tick={{ fill: "var(--muted-foreground)" }} allowDecimals={false} />
                            <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)" }} />
                            <Line type="monotone" dataKey="count" stroke="var(--primary)" strokeWidth={2} dot={{ r: 3 }} name="New Users" />
                          </LineChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {analytics.monthlyBookings.length > 0 && (
                  <Card className="shadow-card">
                    <CardHeader className="pb-3"><CardTitle className="text-base font-medium">Monthly Bookings</CardTitle></CardHeader>
                    <CardContent>
                      <div className="h-48">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={analytics.monthlyBookings}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                            <XAxis dataKey="month" fontSize={11} tick={{ fill: "var(--muted-foreground)" }} />
                            <YAxis fontSize={11} tick={{ fill: "var(--muted-foreground)" }} allowDecimals={false} />
                            <Tooltip contentStyle={{ borderRadius: "8px", border: "1px solid var(--border)", background: "var(--card)", color: "var(--foreground)" }} />
                            <Bar dataKey="bookings" fill="var(--primary)" radius={[4, 4, 0, 0]} name="Bookings" />
                          </BarChart>
                        </ResponsiveContainer>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Doctor Utilization leaderboard */}
              {analytics.doctorUtilization.length > 0 && (
                <Card className="shadow-card">
                  <CardHeader className="pb-3">
                    <CardTitle className="text-base font-medium">Doctor Leaderboard</CardTitle>
                    <p className="text-xs text-muted-foreground">Top doctors by booking volume and approval rate</p>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="dashboard-table">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Doctor</TableHead>
                          <TableHead>Bookings</TableHead>
                          <TableHead>Approved</TableHead>
                          <TableHead>Rate</TableHead>
                          <TableHead>Performance</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {analytics.doctorUtilization.map((d, i) => {
                          const rate = d.bookings > 0 ? Math.round((d.approved / d.bookings) * 100) : 0;
                          return (
                            <TableRow key={d.doctor}>
                              <TableCell>
                                <div className="flex items-center gap-2.5">
                                  <span className="text-xs text-muted-foreground/50 tabular-nums w-4">#{i + 1}</span>
                                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-xs font-bold text-primary">
                                    {d.doctor.charAt(0).toUpperCase()}
                                  </div>
                                  <span className="font-medium text-sm">Dr. {d.doctor}</span>
                                </div>
                              </TableCell>
                              <TableCell className="tabular-nums font-medium">{d.bookings}</TableCell>
                              <TableCell className="tabular-nums">{d.approved}</TableCell>
                              <TableCell>
                                <span className={cn("text-xs font-semibold tabular-nums", rate >= 75 ? "text-emerald-400" : rate >= 50 ? "text-amber-400" : "text-red-400")}>
                                  {rate}%
                                </span>
                              </TableCell>
                              <TableCell>
                                <div className="w-24 h-1.5 rounded-full bg-muted overflow-hidden">
                                  <div className={cn("h-full rounded-full", rate >= 75 ? "bg-emerald-500" : rate >= 50 ? "bg-amber-500" : "bg-red-500")}
                                    style={{ width: `${rate}%` }} />
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                    </div>
                  </CardContent>
                </Card>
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
