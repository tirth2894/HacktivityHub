"use client"
import { signOut } from "next-auth/react";
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Mail, ShieldCheck, Trophy, Award } from "lucide-react"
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
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { useEffect, useState } from "react";
import { Timestamp } from "firebase-admin/firestore";
import { useSession } from "next-auth/react"
import { useParams } from "next/navigation"
/* eslint-disable @typescript-eslint/no-explicit-any */

type HackerProfile = {
  userId: string;
  username: string;
  email: string;
  accountStatus: "active" | "inactive" | "banned" | "deleted";
  profilePic?: string;
  createdAt: Timestamp;
  updatedAt: Timestamp;

  reputationPoints: number;
  rewardPoints: number;
  badges: string[];
  rank: number;
  isOwner?: boolean;
};

type Report = {
  programId: string;
  title: string;
  description: string;
  rewardPoints: number;
  status: string;
  programName?: string; // optional to map program/company names
};
export default function HackerProfile() {
  
  const [hacker, setHacker] = useState<HackerProfile | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [error, setError] = useState<string | null>(null);
  const [reports, setReports] = useState<Report[]>([]);
  const [allReports, setAllReports] = useState<Report[]>([]);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isChangePasswordDialogOpen, setIsChangePasswordDialogOpen] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);

  const { data: session } = useSession()
  // const { username } = useParams()

  // const currentUserId = session?.user?.id
  // const isOwner = currentUserId === id

  // console.log("Viewing:", id)
  // console.log("Logged in as:", currentUserId)
  // console.log("Is Owner:", isOwner)
   const params = useParams()
  const id = params?.id as string

  console.log("Viewing profile:", id)
  const isOwner = session?.user?.id === id

  const handleChangePassword = async () => {
    if (changingPassword) return;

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

      alert("Password changed successfully!");
      // Clear fields (optional)
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setIsChangePasswordDialogOpen(false);
    } catch (err: any) {
      alert(err.message || "Something went wrong");
    } finally {
    setChangingPassword(false);
  }
  };


  useEffect(() => {
    if (hacker) {
      setName(hacker.username || '');
      setEmail(hacker.email || '');
    }
  }, [hacker]);

  useEffect(() => {
    const fetchHackerProfile = async () => {
      try {
       const res = await fetch(`/api/hacker/viewHacker/${id}`);
        if (!res.ok) throw new Error("Failed to fetch hacker profile");

        const data = await res.json();
        setHacker(data);
        console.log(data)
        console.log(data)
      } catch (err: any) {
        setError(err.message || "Unexpected error");
      } finally {
        setLoading(false);
      }
    };

    fetchHackerProfile();
  }, []);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch(`/api/report/viewReport/viewHackerReports/${id}`);
        if (!res.ok) throw new Error("Failed to fetch reports");

        const allReports: Report[] = await res.json();
        setAllReports(allReports);
        console.log(allReports)
        // Filter reports that are resolved and have rewardPoints > 0
        const rewardedReports = allReports.filter(
          (report) =>
            report.status.toLowerCase() === "resolved" &&
            Number(report.rewardPoints) > 0
        );
        console.log(rewardedReports)
        setReports(rewardedReports);
      } catch (err: any) {
        setError(err.message || "Unexpected error fetching reports");
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  const handleUpdateProfile = async () => {
    if (!name || !email || savingProfile) return;
    try {
      setSavingProfile(true);
      console.log(name, email)
      const res = await fetch('/api/user/updateUser', {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ username: name, email }),
      });

      if (!res.ok) {
        const { message } = await res.json();
        throw new Error(message || 'Failed to update profile');
      }

      const updatedData = await res.json();
      console.log(updatedData);
      setHacker((prev) => prev ? { ...prev, username: name, email: email } : prev);
      alert('Profile updated successfully!');
      setIsDialogOpen(false);
    } catch (err: any) {
      alert(err.message || 'Something went wrong');
    } finally {
      setSavingProfile(false);
    }
  };

  const stats = [
    {
      title: "Global Rank",
      value: hacker?.rank && hacker.rank > 0 ? hacker.rank : " - ",
      icon: <Trophy className="w-6 h-6 text-primary" />,
    },
    {
      title: "Reputation",
      value: hacker?.reputationPoints ?? 0,
      icon: <ShieldCheck className="w-6 h-6 text-primary" />,
    },
    {
      title: "Reports",
      value: allReports.length ?? 0,
      icon: <Mail className="w-6 h-6 text-primary" />,
    },
    {
      title: "Rewards",
      value: hacker?.rewardPoints ?? 0,
      icon: <Award className="w-6 h-6 text-primary" />,
    },
  ];

  const specialThanks = reports.reduce((acc: Record<string, { rewards: number; reports: number }>, report) => {
    // Use programId as key, or better: programName if available
    const key = report.programName || report.programId || "Unknown";

    if (!acc[key]) {
      acc[key] = { rewards: 0, reports: 0 };
    }
    acc[key].rewards += Number(report.rewardPoints);
    acc[key].reports += 1;

    return acc;
  }, {});
  const hasSpecialThanks = Object.keys(specialThanks).length > 0;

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
                {hacker?.username?.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <h2 className="mt-3 sm:mt-4 text-xl sm:text-2xl md:text-3xl font-bold tracking-tight text-center break-words max-w-full">
              {hacker?.username || "Anonymous"}
            </h2>
            <p className="text-muted-foreground flex items-center gap-2 text-xs sm:text-sm break-all text-center max-w-full px-2">
               {hacker?.isOwner && <Mail className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" /> }
              {hacker?.isOwner && <span className="truncate">{hacker?.email || "No email"}</span>}
            </p>

            <Separator className="my-3 sm:my-4 w-full" />
            <div className="flex flex-wrap justify-center gap-2 mb-2 w-full px-2">
              {hacker?.badges[0] && <Badge className="px-2 sm:px-3 py-1 flex items-center gap-1 bg-green-500/10 text-green-500 border-green-500/20 text-xs sm:text-sm">
                <ShieldCheck className="w-3 h-3 sm:w-4 sm:h-4" /> 
                <span className="truncate">{hacker?.badges[0]}</span>
              </Badge>}
              {hacker?.badges[1] && <Badge className="px-2 sm:px-3 py-1 flex items-center gap-1 bg-amber-500/10 text-amber-500 border-amber-500/20 text-xs sm:text-sm">
                <Trophy className="w-3 h-3 sm:w-4 sm:h-4" /> 
                <span className="truncate">{hacker?.badges[1]}</span>
              </Badge>}
            </div>
          </div>
          <div className="flex flex-col gap-3 sm:gap-4 mt-auto w-full">
             {hacker?.isOwner && <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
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
                    <Input id="name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder={hacker?.username || "Neo"} 
                      className="mt-1 text-sm sm:text-base" />
                  </div>
                  <div>
                    <Label htmlFor="email" className="text-sm sm:text-base">Email</Label>
                    <Input id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={hacker?.email || "neo@hackmail.com"} 
                      className="mt-1 text-sm sm:text-base" />
                  </div>
                </div>
                <DialogFooter>
                  <Button className="w-full text-sm sm:text-base" onClick={handleUpdateProfile} disabled={savingProfile}>
                    {savingProfile ? "Saving..." : "Save Changes"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>}
             {hacker?.isOwner && <Dialog open={isChangePasswordDialogOpen} onOpenChange={setIsChangePasswordDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="w-full py-3 sm:py-4 gap-2 text-sm sm:text-base">
                  Change Password
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-[90vw] sm:max-w-md mx-4">
                <DialogHeader>
                  <DialogTitle className="text-lg sm:text-xl">Change Password</DialogTitle>
                </DialogHeader>
                <div className="grid gap-3 sm:gap-4 py-3 sm:py-4">
                  <div>
                    <Label htmlFor="current-password" className="text-sm sm:text-base">Current Password</Label>
                    <Input id="current-password" 
                      type="password" 
                      placeholder="••••••••" 
                      className="mt-1 text-sm sm:text-base" 
                      onChange={(e) => setCurrentPassword(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="new-password" className="text-sm sm:text-base">New Password</Label>
                    <Input id="new-password" 
                      type="password" 
                      placeholder="••••••••" 
                      className="mt-1 text-sm sm:text-base" 
                      onChange={(e) => setNewPassword(e.target.value)} />
                  </div>
                  <div>
                    <Label htmlFor="confirm-password" className="text-sm sm:text-base">Confirm Password</Label>
                    <Input id="confirm-password" 
                      type="password" 
                      placeholder="••••••••" 
                      className="mt-1 text-sm sm:text-base" 
                      onChange={(e) => setConfirmPassword(e.target.value)} />
                  </div>
                </div>
                <DialogFooter>
                  <Button className="w-full text-sm sm:text-base" onClick={handleChangePassword} disabled={changingPassword}>
                    {changingPassword ? "Updating..." : "Update Password"}
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>}
             {hacker?.isOwner && (
              <Button variant="destructive" size="sm" className="w-full py-3 sm:py-4 gap-2 text-sm sm:text-base" onClick={() => signOut({ callbackUrl: "/" })} >
                Log out
              </Button>
            )}
          </div>
        </Card>

        {/* Right Section: Stats and Companies */}
        <div className="col-span-1 lg:col-span-2 flex flex-col gap-4 sm:gap-6 h-full">
          {/* Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            {stats.map((stat, index) => (
              <Card key={index} className="flex flex-col items-center justify-center px-2 py-3 sm:py-4 border border-border/50 shadow rounded-xl">
                <div className="p-1.5 sm:p-2 bg-primary/10 rounded-full">{stat.icon}</div>
                <p className="text-lg sm:text-xl font-bold text-primary mt-1">{stat.value}</p>
                <p className="text-[10px] sm:text-xs text-muted-foreground text-center px-1">{stat.title}</p>
              </Card>
            ))}
          </div>
          {/* Companies */}
          <Card className="flex-1 p-3 sm:p-4 border border-border/50 shadow-md rounded-2xl bg-card flex flex-col max-h-[350px] sm:max-h-[420px]">
            <h3 className="text-sm sm:text-base font-semibold mb-2 sm:mb-3 flex items-center gap-2">
              Special Thanks
            </h3>
            <div className="flex-1 space-y-2 sm:space-y-3 overflow-auto">
              {hasSpecialThanks ? (
                <div className="space-y-2 sm:space-y-3">
                  {Object.entries(specialThanks).map(([name, data], i) => (
                    <div
                      key={i}
                      className="flex items-center justify-between p-2 sm:p-3 rounded-xl border border-border/40 hover:border-primary/40 hover:bg-primary/5 transition-all duration-200"
                    >
                      <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                        <Avatar className="w-8 h-8 sm:w-9 sm:h-9 flex-shrink-0">
                          <AvatarFallback className="bg-primary/20 text-primary text-xs sm:text-sm font-bold">
                            {name[0]}
                          </AvatarFallback>
                        </Avatar>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs sm:text-sm font-medium truncate">{name}</p>
                          <p className="text-[10px] sm:text-xs text-muted-foreground">Rewarded: {data.rewards} Points</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 flex-shrink-0 ml-2">
                        {data.reports} Reports
                      </Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs sm:text-sm text-muted-foreground">No special thanks received yet. </p>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}