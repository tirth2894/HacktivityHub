/* eslint-disable @typescript-eslint/no-explicit-any */
"use client"

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mail, Users } from "lucide-react"
// import { ShieldCheck } from "lucide-react"

import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Separator } from "@/components/ui/separator"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { useEffect, useState } from "react"
import { useMemo } from "react";
import { signOut } from "next-auth/react"
export default function AdminProfile() {


  // More than 5, but only 5 will be visible (scroll for the rest)
  const recentActions = [
    { name: "Approved new company", time: "2h ago" },
    { name: "Suspended hacker account", time: "6h ago" },
    { name: "Reviewed 25 reports", time: "1d ago" },
    { name: "Resolved user dispute", time: "2d ago" },
    { name: "Flagged suspicious activity", time: "3d ago" },
    { name: "Verified company credentials", time: "5d ago" },
    { name: "Escalated critical report", time: "1w ago" },
    { name: "Updated security policies", time: "2w ago" },
  ]
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangePasswordDialogOpen, setIsChangePasswordDialogOpen] = useState(false);
  const [adminData, setAdminData] = useState<any>(null);
  const [name, setName] = useState(adminData?.username || "");
  const [email, setEmail] = useState(adminData?.email || "");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [users, setUsers] = useState<Array<any>>([]);
  const [updatingProfile, setUpdatingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const roleCounts = useMemo(() => {
    return users.reduce(
      (acc, user) => {
        if (user.role === "hacker") acc.hacker++;
        if (user.role === "evaluator") acc.evaluator++;
        if (user.role === "company") acc.company++;
        return acc;
      },
      { hacker: 0, evaluator: 0, company: 0 }
    );
  }, [users]);
  const stats = [
    { title: "Total Users", value: users.length - 1, icon: <Users className="w-6 h-6 text-primary" /> },
    { title: "Evaluator Users", value: roleCounts.evaluator, icon: <Users className="w-6 h-6 text-primary" /> },
    { title: "Hacker Users", value: roleCounts.hacker, icon: <Users className="w-6 h-6 text-primary" /> },
    { title: "Company Users", value: roleCounts.company, icon: <Users className="w-6 h-6 text-primary" /> },
  ]
  const fetchAdmin = async () => {
    try {
      const res = await fetch("/api/user/viewUser", {
        method: "GET",
        credentials: "same-origin",
        headers: { "Accept": "application/json" },
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Error ${res.status}`);
      }

      const data = await res.json();
      console.log("Admin data fetched:", data);
      setAdminData(data);
      setName(data.username);
      setEmail(data.email);
    } catch (err: any) {
      console.error("Failed to fetch company profile:", err);
    }
  };

  useEffect(() => {
    fetchAdmin();
  }, []);



  useEffect(() => {
    async function fetchAdminData() {
      try {
        const res = await fetch("/api/admin/viewData");
        const data = await res.json();
        console.log(data)
        if (!res.ok) {
          console.error("Error fetching data:", data.error);
          return;
        }

        const users = data.users || [];
        setUsers(users);
        console.log("Fetched users:", users);


      } catch (error) {
        console.error("Fetch error:", error);
      }
    }

    fetchAdminData();
  }, []);

  const handleChangePassword = async () => {
    if (changingPassword) return; // Prevent multiple submissions
    if (!currentPassword || !newPassword || !confirmPassword) {
      return alert("Please fill in all fields.");
    }

    if (newPassword !== confirmPassword) {
      return alert("New password and confirmation do not match.");
    }

    try {
       setChangingPassword(true);
      const res = await fetch('/api/user/updateUser', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          curPassword: currentPassword,
          password: newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to change password");
      }

      // Clear fields (optional)
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsChangePasswordDialogOpen(false);
    } catch (err: any) {
      console.error("Error changing password:", err);
    }finally {
    setChangingPassword(false);
  }
  };

  const handleProfileUpdate = async () => {
    if (updatingProfile) return; // Prevent multiple submissions
    if (!name || !email) return alert("Please fill all fields");

    try {
      setUpdatingProfile(true);
      const res = await fetch("/api/user/updateUser", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: name, email }),
      });

      const data = await res.json();
      console.log(data)
      if (!res.ok) throw new Error(data.message);

      // await fetchCompany();
      await fetchAdmin();
      setIsEditDialogOpen(false);

    } catch (err: any) {
      console.error("Error updating profile:", err);
    }
    finally {
      setUpdatingProfile(false);
    }
  };

  return (
    <div className="container mx-auto p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">Profile</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
        {/* Left Section: Profile Card (match height with Recent Admin Actions) */}
        <Card className="col-span-1 border border-border/50 shadow-lg rounded-2xl flex flex-col items-center p-6 h-full">
          <div className="flex flex-col items-center">
            <Avatar className="w-28 h-28 border-4 border-primary/50">
              <AvatarImage src="/placeholder-avatar.jpg" alt="Admin avatar" />
              <AvatarFallback className="bg-primary/20 text-primary text-4xl font-bold">
                A
              </AvatarFallback>
            </Avatar>
            <h2 className="mt-4 text-3xl font-bold tracking-tight">{adminData?.username}</h2>
            <p className="text-muted-foreground flex items-center gap-2 text-sm">
              <Mail className="w-4 h-4" /> {adminData?.email}
            </p>
            <Separator className="my-4 w-full" />
            <div className="flex flex-wrap justify-center gap-2 mt-2">
              {/* <Badge className="px-3 py-1 flex items-center gap-1 bg-green-500/10 text-green-500 border-green-500/20">
                <ShieldCheck className="w-4 h-4" /> Verified Admin
              </Badge> */}
            </div>
          </div>

          {/* Push buttons to bottom */}
          <div className="flex flex-col gap-4 mt-auto w-full">
            <Dialog
              open={isEditDialogOpen}
              onOpenChange={(open) => {
                if (!updatingProfile) setIsEditDialogOpen(open);
              }}
            >

              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="w-full py-4 gap-2" onClick={() => setIsEditDialogOpen(true)}>
                  Edit Profile
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Edit Profile</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div>
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" placeholder="Admin User" className="mt-1" value={name} onChange={(e) => setName(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" placeholder="admin@hacktivityhub.com" className="mt-1" value={email} onChange={(e) => setEmail(e.target.value)} />
                  </div>
                </div>
                <DialogFooter>
                  <Button className="w-full" onClick={handleProfileUpdate} disabled={updatingProfile}>{updatingProfile ? "Saving..." : "Save Changes"}</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

           <Dialog
  open={isChangePasswordDialogOpen}
  onOpenChange={(open) => {
    if (!changingPassword) setIsChangePasswordDialogOpen(open);
  }}
>

              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="w-full py-4 gap-2" onClick={() => setIsChangePasswordDialogOpen(true)}>
                  Change Password
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Change Password</DialogTitle>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div>
                    <Label htmlFor="current-password">Current Password</Label>
                    <Input id="current-password" type="password" placeholder="••••••••" className="mt-1" onChange={(e) => setCurrentPassword(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="new-password">New Password</Label>
                    <Input id="new-password" type="password" placeholder="••••••••" className="mt-1" onChange={(e) => setNewPassword(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="confirm-password">Confirm Password</Label>
                    <Input id="confirm-password" type="password" placeholder="••••••••" className="mt-1" onChange={(e) => setConfirmPassword(e.target.value)} />
                  </div>
                </div>
                <DialogFooter>
                  <Button className="w-full" onClick={handleChangePassword}  disabled={changingPassword}>{changingPassword ? "Updating..." : "Update Password"}</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Button variant="destructive" size="sm" className="w-full py-4 gap-2" onClick={() => signOut({ callbackUrl: "/" })}>
              Log out
            </Button>
          </div>
        </Card>

        {/* Right Section: Stats and Actions */}
        <div className="col-span-1 md:col-span-2 flex flex-col gap-6 h-full">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">

            {stats.map((stat, index) => (
              <Card key={index} className="flex flex-col items-center justify-center px-2 py-4 border border-border/50 shadow rounded-xl">
                <div className="p-2 bg-primary/10 rounded-full">{stat.icon}</div>
                <p className="text-xl font-bold text-primary">{stat.value > 0 ? stat.value : 0}</p>
                <p className="text-xs text-muted-foreground text-center">{stat.title}</p>
              </Card>
            ))}
          </div>

          {/* Recent Admin Actions with scroll if more than 5 */}
          <Card className="flex-1 p-4 border border-border/50 shadow-md rounded-2xl bg-card flex flex-col max-h-[420px]">
            <h3 className="text-base font-semibold mb-3 flex items-center gap-2">
              🛠️ Recent Admin Actions
            </h3>
            <div className="flex-1 space-y-3 overflow-y-auto pr-2">
              {recentActions.map((action, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl border border-border/40 hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
                >
                  <div>
                    <p className="text-sm font-medium">{action.name}</p>
                    <p className="text-xs text-muted-foreground">{action.time}</p>
                  </div>
                  <Badge variant="outline" className="text-xs px-2 py-0.5">
                    Action
                  </Badge>
                </div>
              ))}
            </div>
          </Card>
        </div>

      </div>
    </div>
  )
}
