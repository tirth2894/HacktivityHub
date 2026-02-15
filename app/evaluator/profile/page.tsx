"use client"

/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mail, ShieldCheck, Award, FileText, Clock } from "lucide-react"
// import { Trophy, Star } from "lucide-react"
import { useState } from "react"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import React, { useEffect } from "react"
import { signOut } from "next-auth/react"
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

// Firestore timestamp type
export interface FirestoreTimestamp {
  _seconds: number
  _nanoseconds: number
}

// Evaluator user
export interface Evaluator {
  id: string
  username: string
  email: string
  role: "evaluator" | string
}

// Company info
export interface Company {
  id: string
}

// Program info
export interface Program {
  id: string
  name: string
  reportCount: number
  rewardPaid: number
  status: "Active" | "active" | string
  date?: FirestoreTimestamp
  avatar?: string
}

// Stats summary
export interface EvaluatorStats {
  totalPrograms: number
  totalReports: number
  reportsReceived: number
  rewardsPaid: number
}

// Full API response for evaluator profile
export interface Member {
  message: string
  evaluator: Evaluator
  company: Company
  stats: EvaluatorStats
  programs: Program[]
}

export default function HackerProfile() {
  // const stats = [
  //   { title: "Programs", value: "5", icon: <ShieldCheck className="w-6 h-6 text-primary" /> },
  //   { title: "Reports Received", value: "345", icon: <FileText className="w-6 h-6 text-primary" /> },
  //   { title: "Avg. Response Time", value: "2 hours", icon: <Clock className="w-6 h-6 text-primary" /> },
  //   { title: "Rewards Points Paid", value: "12K", icon: <Award className="w-6 h-6 text-primary" /> },
  // ]


  const [member, setMember] = useState<Member | null>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [curPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);


  const [name, setName] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  useEffect(() => {
    if (member?.evaluator) {
      setName(member.evaluator.username || "");
      setEmail(member.evaluator.email || "");
    }
  }, [member]);


  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/evaluator/viewEvaluator", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      })

      if (!res.ok) {
        const errorData = await res.json()
        throw new Error(errorData.error || "Failed to fetch team members")
      }

      const data = await res.json()
      console.log("Fetched evaluator:", data)
      setMember(data)


    } catch (err) {
      console.error("Error fetching team members:", err)
    } finally {
      setLoading(false)
    }
  }

  // Call once on mount
  useEffect(() => {
    fetchProfile()
  }, [])

  const handleProfileUpdate = async () => {
    if (!name || !email || savingProfile) return;

    try {
      setSavingProfile(true);
      const res = await fetch("/api/user/updateUser", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: name, email }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      await fetchProfile();
      setIsEditDialogOpen(false);
      // optionally refresh data
    } catch (err: any) {
      console.error("Profile update error:", err);
    } finally {
      setSavingProfile(false);
    }
  };

  const handlePasswordChange = async () => {
    if (changingPassword) return;

    if (!curPassword || !newPassword || !confirmPassword)
      return;

    if (newPassword !== confirmPassword)
      return;

    try {
      setChangingPassword(true);
      const res = await fetch("/api/user/updateUser", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          curPassword,
          password: newPassword,
        }),
      });

      const data = await res.json();
      console.log("Password change response:", data);

      if (!res.ok) {
        alert(data.message || "Failed to change password");
      }

      setIsPasswordDialogOpen(false); // ✅ close dialog after success

      // Optionally clear form fields
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      console.error("Password change error:", err);
    } finally {
      setChangingPassword(false);
    }
  };


  return (
    <div className="container mx-auto py-4 sm:py-6 px-3 sm:px-4 lg:px-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
        <h1 className="text-2xl sm:text-3xl text-primary font-bold">Profile</h1>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 items-stretch">
        {/* Left Section: Profile Card */}
        <Card className="col-span-1 border border-border/50 shadow-lg rounded-2xl flex flex-col items-center p-4 sm:p-6 h-full">
          <div className="flex flex-col items-center w-full">
            <Avatar className="w-20 h-20 sm:w-24 sm:h-24 md:w-28 md:h-28 border-4 border-primary/50">
              <AvatarFallback className="bg-primary/20 text-primary text-2xl sm:text-3xl md:text-4xl font-bold">
                {member?.evaluator?.username?.[0]?.toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <h2 className="mt-3 sm:mt-4 text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-center break-words max-w-full">
              {member?.evaluator?.username}
            </h2>
            <p className="text-muted-foreground flex items-center gap-2 text-xs sm:text-sm break-all text-center max-w-full px-2">
              <Mail className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" /> {member?.evaluator?.email}
            </p>
            <Separator className="my-3 sm:my-4 w-full" />
            <div className="flex flex-wrap justify-center gap-2 mt-2">
              {/* <Badge className="px-3 py-1 flex items-center gap-1 bg-green-500/10 text-green-500 border-green-500/20">
                <ShieldCheck className="w-4 h-4" /> Verified
              </Badge>
              <Badge className="px-3 py-1 flex items-center gap-1 bg-amber-500/10 text-amber-500 border-amber-500/20">
                <Trophy className="w-4 h-4" /> Top 10
              </Badge>
              <Badge className="px-3 py-1 flex items-center gap-1 bg-sky-500/10 text-sky-500 border-sky-500/20">
                <Star className="w-4 h-4" /> 100+ Reports
              </Badge> */}
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:gap-4 mt-auto w-full">
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="w-full py-3 sm:py-4 gap-2 text-sm sm:text-base">
                  Edit Profile
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[90vw] sm:max-w-md mx-4">
                <DialogHeader>
                  <DialogTitle className="text-lg sm:text-xl">Edit Profile</DialogTitle>
                </DialogHeader>
                <div className="grid gap-3 sm:gap-4 py-3 sm:py-4">
                  <div>
                    <Label htmlFor="name" className="text-sm sm:text-base">Name</Label>
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 text-sm sm:text-base" required />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-sm sm:text-base">Email</Label>
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="neo@hackmail.com" className="mt-1 text-sm sm:text-base" required />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    className="w-full text-sm sm:text-base"
                    onClick={handleProfileUpdate}
                    disabled={savingProfile}
                  >
                    {savingProfile ? "Saving..." : "Save Changes"}
                  </Button>

                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="w-full py-3 sm:py-4 gap-2 text-sm sm:text-base" onClick={() => setIsPasswordDialogOpen(true)}>
                  Change Password
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[90vw] sm:max-w-md mx-4">
                <DialogHeader>
                  <DialogTitle>Change Password</DialogTitle>
                </DialogHeader>
                <div className="grid gap-3 sm:gap-4 py-3 sm:py-4">
                  <div>
                    <Label htmlFor="current-password" className="text-sm sm:text-base">Current Password</Label>
                    <Input id="current-password" type="password" placeholder="••••••••" className="mt-1 text-sm sm:text-base" onChange={(e) => setCurrentPassword(e.target.value)} required />
                  </div>
                  <div>
                    <Label htmlFor="new-password" className="text-sm sm:text-base">New Password</Label>
                    <Input id="new-password" type="password" placeholder="••••••••" className="mt-1 text-sm sm:text-base" onChange={(e) => setNewPassword(e.target.value)} required />
                  </div>
                  <div>
                    <Label htmlFor="confirm-password" className="text-sm sm:text-base">Confirm Password</Label>
                    <Input id="confirm-password" type="password" placeholder="••••••••" className="mt-1 text-sm sm:text-base" onChange={(e) => setConfirmPassword(e.target.value)} required />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    className="w-full text-sm sm:text-base"
                    onClick={handlePasswordChange}
                    disabled={changingPassword}
                  >
                    {changingPassword ? "Updating..." : "Update Password"}
                  </Button>

                </DialogFooter>
              </DialogContent></Dialog>

            <Button variant="destructive" size="sm" className="w-full py-4 gap-2" onClick={() => signOut({ callbackUrl: "/" })}>
              Log out
            </Button>
          </div>
        </Card>

        {/* Right Section: Stats and Companies */}
        <div className="col-span-1 lg:col-span-2 flex flex-col gap-4 sm:gap-6 h-full">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {/* {stats.map((stat, index) => ( */}
            <Card className="flex flex-col items-center justify-center px-2 py-3 sm:py-4 border border-border/50 shadow rounded-xl">
              <div className="p-1.5 sm:p-2 bg-primary/10 rounded-full"><ShieldCheck className="w-6 h-6 text-primary" /></div>
              <p className="text-lg sm:text-xl font-bold text-primary mt-1">{member?.stats?.totalPrograms}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground text-center px-1">Programs</p>
            </Card>
            <Card className="flex flex-col items-center justify-center px-2 py-3 sm:py-4 border border-border/50 shadow rounded-xl">
              <div className="p-1.5 sm:p-2 bg-primary/10 rounded-full"><ShieldCheck className="w-6 h-6 text-primary" /></div>
              <p className="text-lg sm:text-xl font-bold text-primary mt-1">{member?.stats?.totalReports}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground text-center px-1">Reports</p>
            </Card>
            <Card className="flex flex-col items-center justify-center px-2 py-3 sm:py-4 border border-border/50 shadow rounded-xl">
              <div className="p-1.5 sm:p-2 bg-primary/10 rounded-full"><ShieldCheck className="w-6 h-6 text-primary" /></div>
              <p className="text-lg sm:text-xl font-bold text-primary mt-1">{member?.stats?.reportsReceived}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground text-center px-1">Reports Received</p>
            </Card>
            <Card className="flex flex-col items-center justify-center px-2 py-3 sm:py-4 border border-border/50 shadow rounded-xl">
              <div className="p-1.5 sm:p-2 bg-primary/10 rounded-full"><ShieldCheck className="w-6 h-6 text-primary" /></div>
              <p className="text-lg sm:text-xl font-bold text-primary mt-1">{member?.stats?.rewardsPaid}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground text-center px-1">Rewards Paid</p>
            </Card>
            {/* // ))} */}
          </div>


          {/* Top Evaluators / Team Members */}
          <Card className="flex-1 p-3 sm:p-4 border border-border/50 shadow-md rounded-2xl bg-card flex flex-col max-h-[350px] sm:max-h-[420px]">
            <h3 className="text-sm sm:text-base font-semibold mb-2 sm:mb-3 flex items-center gap-2">
              Top Programs
            </h3>
            <div className="flex-1 space-y-2 sm:space-y-3 overflow-auto">
              {
                member?.programs?.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No programs found.</p>
                ) : null
              }
              {
                member?.programs?.map((program: Program, i: number) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-3 rounded-xl border border-border/40 hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
                  >
                    <div className="flex items-center gap-3">
                    <Avatar className="w-9 h-9">
                      {/* The Avatar will now show the team member's image */}
                        <AvatarImage src={program?.avatar} alt={program?.name} />
                        <AvatarFallback className="bg-primary/20 text-primary text-sm font-bold">
                          {program?.name?.[0]}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        {/* Displaying their name and role/title */}
                        <p className="text-sm font-medium">{program?.name}</p>
                        {/* <p className="text-xs text-muted-foreground">{pro.role}</p> */}
                      </div>
                    </div>
                    {/* The badge now shows performance metrics */}
                    <Badge variant="outline" className="text-xs px-2 py-0.5">
                      {program?.reportCount} Reports Evaluated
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