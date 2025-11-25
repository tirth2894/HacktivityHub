"use client"
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mail, ShieldCheck, Award, FileText, Clock } from "lucide-react"
// import { Trophy, Star } from "lucide-react"
import { signOut } from "next-auth/react";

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

export default function HackerProfile() {

  const [company, setCompany] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangePasswordDialogOpen, setIsChangePasswordDialogOpen] = useState(false);
  const [name, setName] = useState(company?.userProfile?.username || "");
  const [email, setEmail] = useState(company?.userProfile?.email || "");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [members, setMembers] = useState<any[]>([])

  const fetchCompany = async () => {
    try {
      const res = await fetch("/api/company/viewCompany", {
        method: "GET",
        credentials: "same-origin",
        headers: { "Accept": "application/json" },
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Error ${res.status}`);
      }

      const data = await res.json();
      console.log ("Company data fetched:", data);
      setCompany(data);
      setName(data.userProfile.username);
      setEmail(data.userProfile.email);
    } catch (err: any) {
      console.error("Failed to fetch company profile:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompany();
  }, []);

  const handleProfileUpdate = async () => {
    if (!name || !email) return alert("Please fill all fields");

    try {
      const res = await fetch("/api/user/updateUser", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: name, email }),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.message);

      alert("Profile updated successfully!");
      await fetchCompany();

      setIsEditDialogOpen(false);
      // optionally refresh data
    } catch (err: any) {
      alert(err.message || "Failed to update profile");
    }
  };
  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      return alert("Please fill in all fields.");
    }

    if (newPassword !== confirmPassword) {
      return alert("New password and confirmation do not match.");
    }

    try {
      const res = await fetch('/api/user/updateUser', {
        method: 'PUT',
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

      alert("Password changed successfully!");
      // Clear fields (optional)
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsChangePasswordDialogOpen(false);
    } catch (err: any) {
      alert(err.message || "Something went wrong");
    }
  };

  const fetchTeamMembers = async () => {
      try {
        const res = await fetch("/api/evaluators/viewTeam", {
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
        console.log("Fetched team members:", data.members)
        console.log(data.members.length)
        setMembers(data.members || [])
      } catch (err) {
        console.error("Error fetching team members:", err)
      } finally {
        setLoading(false)
      }
    }
  
    // Call once on mount
    useEffect(() => {
      fetchTeamMembers()
    }, [])
 
  const companyEvaluators = [
    {
      name: 'Alice Johnson',
      avatar: '/images/avatars/alice.jpg', // Placeholder path
      role: 'Evaluator',
      reports: 125, // Total reports processed/evaluated
      vulnerabilitiesFixed: 85 // Total vulnerabilities confirmed and fixed
    },
    {
      name: 'Bob Smith',
      avatar: '/images/avatars/bob.jpg', // Placeholder path
      role: 'Evaluator',
      reports: 98,
      vulnerabilitiesFixed: 64
    },
    {
      name: 'Charlie Davis',
      avatar: '/images/avatars/charlie.jpg', // Placeholder path
      role: 'Evaluator',
      reports: 72,
      vulnerabilitiesFixed: 51
    },
    {
      name: 'Diana Lee',
      avatar: '/images/avatars/diana.jpg', // Placeholder path
      role: 'Evaluator',
      reports: 55,
      vulnerabilitiesFixed: 38
    },
    {
      name: 'Ethan Hunt',
      avatar: '/images/avatars/ethan.jpg', // Placeholder path
      role: 'Evaluator',
      reports: 40,
      vulnerabilitiesFixed: 30
    },
  ];

  return (

    <div className="container mx-auto p-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">Profile</h1>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Left Section: Profile Card */}
        <Card className="col-span-1 border border-border/50 shadow-lg rounded-2xl flex flex-col items-center p-6">
          <div className="flex flex-col items-center">
            <Avatar className="w-28 h-28 border-4 border-primary/50">
              <AvatarImage src="/placeholder-avatar.jpg" alt="Hacker avatar" />
              <AvatarFallback className="bg-primary/20 text-primary text-4xl font-bold">
                C
              </AvatarFallback>
            </Avatar>
            <h2 className="mt-4 text-3xl font-bold tracking-tight">{company?.userProfile?.username}</h2>
            <p className="text-muted-foreground flex items-center gap-2 text-sm">
              <Mail className="w-4 h-4" /> {company?.userProfile?.email}
            </p>
            <Separator className="my-4 w-full" />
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
          <div className="flex flex-col gap-4 mt-auto w-full">
            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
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
                    <Input id="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1" />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="neo@hackmail.com" className="mt-1" />
                  </div>
                </div>
                <DialogFooter>
                  <Button className="w-full" onClick={handleProfileUpdate}>Save Changes</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog open={isChangePasswordDialogOpen} onOpenChange={setIsChangePasswordDialogOpen}>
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
                  <Button className="w-full" onClick={handleChangePassword}>Update Password</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Button variant="destructive" size="sm" className="w-full py-4 gap-2" onClick={() => signOut({ callbackUrl: "/" })}>
              Log out
            </Button>
          </div>
        </Card>

        {/* Right Section: Stats and Companies */}
        <div className="col-span-1 md:col-span-2 flex flex-col gap-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <Card  className="flex flex-col items-center justify-center px-2 py-4 border border-border/50 shadow rounded-xl">
                <div className="p-2 bg-primary/10 rounded-full"><ShieldCheck className="w-6 h-6 text-primary" /></div>
                <p className="text-xl font-bold text-primary">{company?.stats.programsCount}</p>
                <p className="text-xs text-muted-foreground text-center">Programs</p>
              </Card>
               <Card  className="flex flex-col items-center justify-center px-2 py-4 border border-border/50 shadow rounded-xl">
                <div className="p-2 bg-primary/10 rounded-full"><FileText className="w-6 h-6 text-primary" /></div>
                <p className="text-xl font-bold text-primary">{company?.stats.reportsReceived}</p>
                <p className="text-xs text-muted-foreground text-center">Reports Received</p>
              </Card>
               <Card  className="flex flex-col items-center justify-center px-2 py-4 border border-border/50 shadow rounded-xl">
                <div className="p-2 bg-primary/10 rounded-full"><Clock className="w-6 h-6 text-primary" /> </div>
                <p className="text-xl font-bold text-primary">{company?.stats.avgResponseTime}</p>
                <p className="text-xs text-muted-foreground text-center">Avg. Response Time</p>
              </Card>
               <Card  className="flex flex-col items-center justify-center px-2 py-4 border border-border/50 shadow rounded-xl">
                <div className="p-2 bg-primary/10 rounded-full"><Award className="w-6 h-6 text-primary" /></div>
                <p className="text-xl font-bold text-primary">{company?.stats.rewardsPaid}</p>
                <p className="text-xs text-muted-foreground text-center">Rewards Points Paid</p>
              </Card>
          </div>

          {/* Top Evaluators / Team Members */}
          <Card className="flex-1 p-4 border border-border/50 shadow-md rounded-2xl bg-card flex flex-col">
            <h3 className="text-base font-semibold mb-3 flex items-center gap-2">
              Top Evaluators
            </h3>
            <div className="flex-1 space-y-3 max-h-80 overflow-y-auto scrollbar-thin scrollbar-thumb-primary/20 scrollbar-track-transparent">
              {members?.map((member, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-xl border border-border/40 hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
                >
                  <div className="flex items-center gap-3">
                    <Avatar className="w-9 h-9">
                      {/* The Avatar will now show the team member's image */}
                      <AvatarImage src={member?.avatar} alt={member?.username} />
                      <AvatarFallback className="bg-primary/20 text-primary text-sm font-bold">
                        {member?.username?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      {/* Displaying their name and role/title */}
                      <p className="text-sm font-medium">{member?.username}</p>
                      <p className="text-xs text-muted-foreground">{member?.role}</p>
                    </div>
                  </div>
                  {/* The badge now shows performance metrics */}
                  <Badge variant="outline" className="text-xs px-2 py-0.5">
                    {member?.reportsResolved} Reports Evaluated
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