"use client"
/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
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


interface FirestoreTimestamp {
  _seconds: number;
  _nanoseconds: number;
}

interface UserProfile {
  userId: string;
  username: string;
  email: string;
  role: string;
  profilePic: string;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
  accountStatus: string;
}

interface CompanyStats {
  programsCount: number;
  reportsReceived: number;
  avgResponseTime: number;
  rewardsPaid: number;
}

interface RecentProgram {
  id: string;
  programName: string;
  createdAt: FirestoreTimestamp;
  status: string;
}

interface DashboardData {
  recentPrograms: RecentProgram[];
}

interface TeamMember {
  userId: string;
  username: string;
  role: string;
  avatar?: string;
  reportsResolved: number;
}

interface Company {
  userId: string;
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;

  userProfile: UserProfile;
  stats: CompanyStats;
  dashboarddata: DashboardData;

  teamMembers: string[]; // IDs
  topVulnerabilities: any[]; // you can refine later
}
const pricing = {
  silver: {
    monthly: 0,
    "6months": 0,
    yearly: 0,
  },
  gold: {
    monthly: 999,
    "6months": 2999,
    yearly: 4999,
  },
  platinum: {
    monthly: 1999,
    "6months": 4999,
    yearly: 9999,
  },
};

const FeatureItem = ({ text, active = false }: { text: string; active?: boolean }) => (
  <li className="flex items-center gap-3">
    <div className={`rounded-full p-1 ${active ? "bg-blue-400/30" : "bg-green-100"}`}>
      <svg className={`w-3.5 h-3.5 ${active ? "text-white" : "text-green-600"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
      </svg>
    </div>
    <span className={active ? "text-blue-50 font-medium" : "text-gray-600"}>{text}</span>
  </li>
);
export default function HackerProfile() {

  const [company, setCompany] = useState<Company | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangePasswordDialogOpen, setIsChangePasswordDialogOpen] = useState(false);
  const [name, setName] = useState(company?.userProfile?.username || "");
  const [email, setEmail] = useState(company?.userProfile?.email || "");
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [members, setMembers] = useState<TeamMember[]>([])
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false);
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
  const [isPlanDialogOpen, setIsPlanDialogOpen] = useState(false);
  const [planDuration, setPlanDuration] = useState<"monthly" | "6months" | "yearly">("monthly");

  const [currentPlan, setCurrentPlan] = useState<{
    plan: string | null;
    duration: string | null;
    active: boolean;
  }>({
    plan: null,
    duration: null,
    active: false,
  });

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
      console.log("Company data fetched:", data);
      setCompany(data);
      setName(data.userProfile.username);
      setEmail(data.userProfile.email);
    } catch (err: any) {
      console.error("Failed to fetch company profile:", err);
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchCompany();
  }, []);

  const handleProfileUpdate = async () => {
    if (!name || !email || isUpdatingProfile) return;

    try {
      setIsUpdatingProfile(true);
      const res = await fetch("/api/user/updateUser", {
        method: "PATCH",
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
    } finally {
      setIsUpdatingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (isUpdatingPassword) return;
    if (!currentPassword || !newPassword || !confirmPassword) {
      return alert("Please fill in all fields.");
    }

    if (newPassword !== confirmPassword) {
      return alert("New password and confirmation do not match.");
    }

    try {
      setIsUpdatingPassword(true);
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

      alert("Password changed successfully!");
      // Clear fields (optional)
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsChangePasswordDialogOpen(false);
    } catch (err: any) {
      alert(err.message || "Something went wrong");
    } finally {
      setIsUpdatingPassword(false);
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
    }
  }

  // Call once on mount
  useEffect(() => {
    fetchTeamMembers()
  }, [])

  const fetchPlan = async () => {
    try {
      const res = await fetch("/api/subscription/viewSubscription");
      const data = await res.json();
      console.log(data)
      if (res.ok) {
        setCurrentPlan(data);
      }
    } catch (err) {
      console.log(err);
    }
  };

  useEffect(() => {
    fetchPlan();
  }, []);

  const handleSubscribe = async (plan: "silver" | "gold" | "platinum") => {
    try {
      const res = await fetch("/api/subscription/createSubscription", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          plan,
          duration: planDuration,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message);
      }

      alert("Subscription activated!");
      fetchPlan()

    } catch (err: any) {
      alert(err.message);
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
                {company?.userProfile?.username?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <h2 className="mt-3 sm:mt-4 text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-center break-words max-w-full">
              {company?.userProfile?.username}
            </h2>
            <p className="text-muted-foreground flex items-center gap-2 text-xs sm:text-sm break-all text-center max-w-full px-2">
              <Mail className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />  {company?.userProfile?.email}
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
                    disabled={isUpdatingProfile}
                  >
                    {isUpdatingProfile ? "Saving..." : "Save Changes"}
                  </Button>

                </DialogFooter>
              </DialogContent>
            </Dialog>
            <Dialog open={isChangePasswordDialogOpen} onOpenChange={setIsChangePasswordDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="w-full py-3 sm:py-4 gap-2 text-sm sm:text-base" onClick={() => setIsChangePasswordDialogOpen(true)}>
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
                    onClick={handleChangePassword}
                    disabled={isUpdatingPassword}
                  >
                    {isUpdatingPassword ? "Updating..." : "Update Password"}
                  </Button>

                </DialogFooter>
              </DialogContent>
            </Dialog>

            <Dialog open={isPlanDialogOpen} onOpenChange={setIsPlanDialogOpen}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full py-3 sm:py-4 text-sm sm:text-base"
                >
                  Subscription Plan
                </Button>
              </DialogTrigger>

              <DialogContent className="max-w-[95vw] sm:max-w-6xl bg-slate-50/50 backdrop-blur-xl border-none shadow-2xl p-0 max-h-[100vh] overflow-y-auto">
                <div className="p-2 sm:p-4 lg:p-2">
                  <DialogHeader className="mb-8">
                    <DialogTitle className="text-3xl font-extrabold text-center bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
                      Elevate Your Strategy
                    </DialogTitle>
                    <p className="text-center text-gray-500 mt-2">
                      Select the perfect plan for your program.
                    </p>
                  </DialogHeader>

                  {/* Toggle */}
                  <div className="flex items-center justify-between mb-10 flex-wrap gap-4 m-5">

                    {/* CENTER (Toggle Buttons) */}
                    <div className="flex bg-gray-200/50 p-1.5 rounded-2xl backdrop-blur-sm border border-gray-200">
                      {["monthly", "6months", "yearly"].map((type) => (
                        <button
                          key={type}
                          onClick={() => setPlanDuration(type as any)}
                          className={`relative px-6 py-2.5 text-sm font-semibold rounded-xl transition-all duration-300 ${planDuration === type
                            ? "bg-white text-blue-600 shadow-lg scale-105"
                            : "text-gray-500 hover:text-gray-800"
                            }`}
                        >
                          {type === "monthly" && "Monthly"}
                          {type === "6months" && "6 Months"}
                          {type === "yearly" && (
                            <span className="flex items-center gap-2">
                              Yearly
                              <span className="bg-green-100 text-green-600 text-[10px] px-2 py-0.5 rounded-full uppercase tracking-wider">
                                Save 20%
                              </span>
                            </span>
                          )}
                        </button>
                      ))}
                    </div>

                    {/* RIGHT SIDE (Current Plan) */}
                    <div className="text-right">
                      <p className="text-xs text-gray-500">Current Plan</p>
                      <p className="text-sm font-bold text-blue-600">
  {currentPlan?.active
    ? `${currentPlan.plan?.toUpperCase()} (${currentPlan.duration})`
    : "SILVER (DEFAULT PLAN)"}
</p>
                    </div>

                  </div>

                  {/* Cards */}
                 
 <div className="grid grid-cols-1 md:grid-cols-3 gap-4 lg:gap-6 items-stretch px-2 pb-4">

                    {/* SILVER */}
                    <Card className="flex flex-col justify-between p-5 lg:p-8 rounded-2xl border-none shadow-sm bg-white/80">
                      <div>
                        <h3 className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">Starter</h3>
                        <h4 className="text-xl font-bold text-gray-800">Silver</h4>
                        <div className="flex items-baseline my-4">
                          <span className="text-3xl font-black text-gray-900">
  Free
</span>
                        </div>
                        <ul className="space-y-3 mb-6">
                          <FeatureItem text="2 Private Programs" />
                          <FeatureItem text="5 Public Programs" />

                          <FeatureItem text="5 Evaluators" />
                          {/* <FeatureItem text="Basic Email Support" /> */}
                        </ul>
                      </div>
                     <Button
  disabled
  className="w-full py-5 rounded-xl bg-blue-600 text-white font-bold text-sm cursor-not-allowed"
>
  Current Plan
</Button>
                    </Card>

                    {/* GOLD - Removed forced scale, added lg:scale for large screens only */}
                    <Card className="relative flex flex-col justify-between p-5 lg:p-8 rounded-2xl border-none shadow-xl bg-gradient-to-b from-blue-600 to-blue-700 text-white lg:scale-105 z-10">
                      <div className="absolute -top-3 inset-x-0 flex justify-center">
                        <span className="bg-amber-400 text-amber-900 text-[10px] font-black px-3 py-1 rounded-full shadow-lg uppercase">
                          Most Popular
                        </span>
                      </div>
                      <div>
                        <h3 className="text-[10px] uppercase tracking-widest font-bold text-blue-200 mb-1">Professional</h3>
                        <h4 className="text-xl font-bold">Gold</h4>
                        <div className="flex items-baseline my-4">
                          <span className="text-4xl font-black">₹{pricing.gold[planDuration]}</span>
                          <span className="text-blue-100 ml-1 text-xs">/mo</span>
                        </div>
                        <ul className="space-y-3 mb-6">
                          <FeatureItem text="5 Private Programs" active />
                          <FeatureItem text="10 Public Programs" active />

                          <FeatureItem text="10 Evaluators" active />
                          {/* <FeatureItem text="Priority Support" active /> */}
                        </ul>
                      </div>
                       <Button
                          onClick={() => handleSubscribe("gold")}
                          className="w-full py-5 rounded-xl bg-white text-blue-600 hover:bg-blue-50 shadow-lg font-black text-sm"
                        >
                          Upgrade Now
                        </Button>
                    </Card>

                    {/* PLATINUM */}
                    <Card className="flex flex-col justify-between p-5 lg:p-8 rounded-2xl border-none shadow-sm bg-white/80">
                      <div>
                        <h3 className="text-[10px] uppercase tracking-widest font-bold text-gray-400 mb-1">Enterprise</h3>
                        <h4 className="text-xl font-bold text-gray-800">Platinum</h4>
                        <div className="flex items-baseline my-4">
                          <span className="text-3xl font-black text-gray-900">₹{pricing.platinum[planDuration]}</span>
                          <span className="text-gray-400 ml-1 text-xs">/mo</span>
                        </div>
                        <ul className="space-y-3 mb-6">
                          <FeatureItem text="25 Private Programs" />
                          <FeatureItem text="Unlimited Public Programs" />

                          <FeatureItem text="Unlimited Evaluators" />
                          {/* <FeatureItem text="Dedicated Manager" /> */}
                        </ul>
                      </div>
                      <Button
                          onClick={() => handleSubscribe("platinum")}
                          className="w-full py-5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm"
                        >
                          Go Premium
                        </Button>
                    </Card>

                  </div>
                </div>
              </DialogContent>
            </Dialog>

            <Button variant="destructive" size="sm" className="w-full py-3 sm:py-4 gap-2 text-sm sm:text-base" onClick={() => signOut({ callbackUrl: "/" })}>
              Log out
            </Button>
          </div>
        </Card>

        {/* Right Section: Stats and Companies */}
        <div className="col-span-1 lg:col-span-2 flex flex-col gap-4 sm:gap-6 h-full">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <Card className="flex flex-col items-center justify-center px-2 py-3 sm:py-4 border border-border/50 shadow rounded-xl">
              <div className="p-1.5 sm:p-2 bg-primary/10 rounded-full"><ShieldCheck className="w-6 h-6 text-primary" /></div>
              <p className="text-lg sm:text-xl font-bold text-primary mt-1">{company?.stats.programsCount}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground text-center px-1">Programs</p>
            </Card>
            <Card className="flex flex-col items-center justify-center px-2 py-3 sm:py-4 border border-border/50 shadow rounded-xl">
              <div className="p-1.5 sm:p-2 bg-primary/10 rounded-full"><FileText className="w-6 h-6 text-primary" /></div>
              <p className="text-lg sm:text-xl font-bold text-primary mt-1">{company?.stats.reportsReceived}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground text-center px-1">Reports Received</p>
            </Card>
            <Card className="flex flex-col items-center justify-center px-2 py-3 sm:py-4 border border-border/50 shadow rounded-xl">
              <div className="p-1.5 sm:p-2 bg-primary/10 rounded-full"><Clock className="w-6 h-6 text-primary" /> </div>
              <p className="text-lg sm:text-xl font-bold text-primary mt-1">{company?.stats.avgResponseTime}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground text-center px-1">Avg. Response Time</p>
            </Card>
            <Card className="flex flex-col items-center justify-center px-2 py-3 sm:py-4 border border-border/50 shadow rounded-xl">
              <div className="p-1.5 sm:p-2 bg-primary/10 rounded-full"><Award className="w-6 h-6 text-primary" /></div>
              <p className="text-lg sm:text-xl font-bold text-primary mt-1">{company?.stats.rewardsPaid}</p>
              <p className="text-[10px] sm:text-xs text-muted-foreground text-center px-1">Rewards Points </p>
            </Card>
          </div>

          {/* Top Evaluators / Team Members */}
          <Card className="flex-1 p-3 sm:p-4 border border-border/50 shadow-md rounded-2xl bg-card flex flex-col max-h-[350px] sm:max-h-[420px]">
            <h3 className="text-sm sm:text-base font-semibold mb-2 sm:mb-3 flex items-center gap-2">
              Top Evaluators
            </h3>
            <div className="flex-1 space-y-2 sm:space-y-3 overflow-auto">
              {members.length === 0 && <p className="text-sm text-muted-foreground">No evaluators found yet.</p>}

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