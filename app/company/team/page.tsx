"use client"

import { useState, useEffect } from "react"
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { ArrowUpDown } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { MoreVertical, UserX, UserCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"


export interface TeamMember {
  id: string;
  username: string;
  email: string;

  role: "evaluator" | string;
  accountStatus: "active" | "inactive" | string;

  reportsAssigned: number;
  reportsHandled: number;
  reportsResolved: number;
  rewardedReports: number;

  totalRewardPoints: number;
}

export interface CompanyReport {
  id: string;

  programId: string;
  programName?: string;
  companyName?: string;

  title: string;
  description: string;
  bugType: string;
  severity: "Low" | "Medium" | "High" | "Critical" | string;
  status: string;

  stepsToReproduce: string;

  affectedEndpoints: string[];
  evidence: string[];

  hackerIds: string[];
  hackerName?: string;

  handledBy: string[];

  rewardPoints: number;
  reputationChange: number;

  isPublic: boolean;

  createdAt: {
    _seconds: number;
    _nanoseconds: number;
  };
  updatedAt: {
    _seconds: number;
    _nanoseconds: number;
  };
}

export default function TeamPage() {
  // const [team, setTeam] = useState(initialTeam)
  // const [reports] = useState(initialReports)
  const [search, setSearch] = useState("")
  const [sortConfig, setSortConfig] = useState<{
    key: keyof TeamMember
    direction: "asc" | "desc"
  } | null>(null);

  const [newMember, setNewMember] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  })

  // Assign reports dialog state
  const [assignDialogOpen, setAssignDialogOpen] = useState(false)
  const [selectedMember, setSelectedMember] = useState<string | null>(null)
  const [selectedReports, setSelectedReports] = useState<string[]>([])
  const [members, setMembers] = useState<TeamMember[]>([])
  const [reports, setReports] = useState<CompanyReport[]>([])
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [plan, setPlan] = useState<string>("silver")

  const handleAddMember = async () => {
    const { name, email, password, confirmPassword } = newMember;
    setFormError(null);

    if (!name || !email || !password || !confirmPassword) {
      setFormError("All fields are required.");
      return;
    }
    if (password !== confirmPassword) {
      setFormError("Passwords do not match.");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/evaluators/addTeam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: name,
          email,
          password,
        }),
      });

      const data = await res.json();
      console.log(data);
      if (!res.ok) {
        setFormError("Failed to add evaluator.");
        return;
      }

      await fetchTeamMembers();
      setNewMember({ name: "", email: "", password: "", confirmPassword: "" });
      setAddDialogOpen(false);
    } catch (error) {
      console.error(error);
      setFormError("Something went wrong. Please try again.");
    } finally {
      setSaving(false); // stop saving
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

  const fetchCompanyReports = async () => {
    try {
      const res = await fetch('/api/report/viewReport/viewCompanyReports/', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // ensures JWT/session cookies are sent
      });

      if (!res.ok) {
        console.error('Failed to fetch company reports:', res.statusText);
        return;
      }

      const data = await res.json();
      console.log(data)
      setReports(data);
    } catch (error) {
      console.error('Error fetching company reports:', error);
    }
  };
  useEffect(() => {
    fetchCompanyReports();
  }, []);

  // Filtering
  const filteredTeam = members.filter((member) => {
    return member?.username?.toLowerCase().includes(search.toLowerCase())
  })
  // Sorting
  const sortedTeam = [...filteredTeam].sort((a, b) => {
    if (!sortConfig) return 0;

    const { key, direction } = sortConfig;

    const valA = a[key];
    const valB = b[key];

    if (typeof valA === "number" && typeof valB === "number") {
      return direction === "asc" ? valA - valB : valB - valA;
    }

    if (typeof valA === "string" && typeof valB === "string") {
      return direction === "asc"
        ? valA.localeCompare(valB)
        : valB.localeCompare(valA);
    }

    return 0;
  });

  const requestSort = (key: keyof TeamMember) => {
    let direction: "asc" | "desc" = "asc"
    if (
      sortConfig &&
      sortConfig.key === key &&
      sortConfig.direction === "asc"
    ) {
      direction = "desc"
    }
    setSortConfig({ key, direction })
  }

  const renderHeader = (label: string, key?: keyof TeamMember) => (
    <th
      className={`p-2 ${key ? "cursor-pointer select-none" : ""}`}
      onClick={key ? () => requestSort(key) : undefined}
    >
      <div className="flex items-center gap-1">
        {label}
        {key && <ArrowUpDown className="w-4 h-4 opacity-60" />}
      </div>
    </th>
  )


  // const handleDelete = (id: number) => {
  //   setMembers(members.filter((member) => member.id !== id))
  // }

  const toggleReport = (reportId: string) => {
    setSelectedReports((prev) =>
      prev.includes(reportId)
        ? prev.filter((id) => id !== reportId)
        : [...prev, reportId]
    )
  }

  const handleAssign = async () => {
    if (!selectedMember || selectedReports.length === 0) return;
    setAssigning(true);
    try {
      console.log(
        "Assigning reports:",
        selectedReports,
        "to member:",
        selectedMember
      );

      const res = await fetch("/api/report/assignReport/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          reportIds: selectedReports,
          memberId: selectedMember,
        }),
      });

      const data = await res.json();
      console.log(data)
      if (!res.ok) {
        throw new Error(data.message || "Failed to assign reports");
      }

      console.log("Assignment successful:", data);

      // Optional: refresh data / show toast
      // router.refresh();
      // toast.success("Reports assigned successfully");
    } catch (error) {
      console.error("Error assigning reports:", error);
      // toast.error("Assignment failed");
    } finally {
      setAssigning(false);
      setSelectedReports([]);
      setSelectedMember(null);
      setAssignDialogOpen(false);
      await fetchCompanyReports();
      await fetchTeamMembers();
    }
  };


  const handleStatusChange = async (memberId: string, currentStatus: string) => {
    try {
      // Determine next status
      const newStatus =
        currentStatus.toLowerCase() === "active" ? "inactive" : "active";

      const res = await fetch("/api/evaluators/updateTeam", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          evaluatorId: memberId,
          newStatus,
        }),
        credentials: "include", // send cookies for JWT
      });

      const data = await res.json();
      if (!res.ok) {
        console.error("Error updating evaluator:", data.error);
        return;
      }

      // ✅ Update UI
      setMembers((prev) =>
        prev.map((m) =>
          m.id === memberId ? { ...m, accountStatus: newStatus } : m
        )
      );

    } catch (error) {
      console.error("Error updating evaluator:", error);
    }
  };


  const fetchSubscription = async () => {
    try {
      const res = await fetch("/api/subscription/viewSubscription")

      if (!res.ok) {
        setPlan("silver")
        return
      }

      const data = await res.json()

      // 🚨 If no subscription at all
      if (!data || !data.active || !data.expiresAt) {
        setPlan("silver")
        return
      }

      // safe expiry handling
      const expiry = data.expiresAt?._seconds
        ? new Date(data.expiresAt._seconds * 1000)
        : null

      // if expiry missing → treat as silver
      if (!expiry) {
        setPlan("silver")
        return
      }

      // expired → silver
      if (expiry <= new Date()) {
        setPlan("silver")
        return
      }

      // valid → use plan (fallback silver)
      setPlan((data.plan || "silver").toLowerCase())

    } catch (err) {
      console.log(err)
      setPlan("silver")
    }
  }
  useEffect(() => {
    fetchSubscription()
  }, [])

  const evaluatorLimit: Record<string, number> = {
    silver: 5,
    gold: 10,
    platinum: Infinity,
  }

  const canAddEvaluator = () => {
    const limit = evaluatorLimit[plan] ?? evaluatorLimit.silver
    return members.length < limit
  }

  return (
    <div className="container mx-auto py-3 sm:py-4 md:py-6 px-3 sm:px-4 lg:px-6">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6">
        <h1 className="text-2xl sm:text-3xl text-primary font-bold">Evaluators</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
        <Card>
          <CardHeader className="pb-2 px-4 sm:px-6">
            <CardTitle className="text-xs sm:text-sm font-medium">Total Evaluators</CardTitle>
          </CardHeader>
          <CardContent className="text-xl sm:text-2xl font-bold px-4 sm:px-6 pb-4 sm:pb-6">
            {members?.length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 px-4 sm:px-6">
            <CardTitle className="text-xs sm:text-sm font-medium">Active Evaluators</CardTitle>
          </CardHeader>
          <CardContent className="text-xl sm:text-2xl font-bold px-4 sm:px-6 pb-4 sm:pb-6">
            {members?.filter((m) => m.accountStatus === "active").length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2 px-4 sm:px-6">
            <CardTitle className="text-xs sm:text-sm font-medium">Reports Resolved</CardTitle>
          </CardHeader>
          <CardContent className="text-xl sm:text-2xl font-bold px-4 sm:px-6 pb-4 sm:pb-6">
            {members?.reduce((acc, m) => acc + m.reportsResolved, 0)}
          </CardContent>
        </Card>
      </div>

      {/* Search + Add */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
        <Input
          placeholder="Search evaluator..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-56 text-sm"
        />

        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
         <Button
  onClick={() => {
    if (!canAddEvaluator()) {
      alert(
        plan === "silver"
          ? "Silver plan allows only 5 evaluators. Upgrade your plan."
          : "Evaluator limit reached for your plan."
      )
      return
    }

    setAddDialogOpen(true)
  }}
  className="bg-primary text-primary-foreground hover:opacity-90 w-full sm:w-auto text-sm"
>
  + Add Evaluator
</Button>
          <DialogContent className="max-w-[90vw] sm:max-w-md mx-4">
            <DialogHeader>
              <DialogTitle className="text-lg sm:text-xl">Add Evaluator</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Input
                placeholder="Full Name"
                value={newMember.name}
                onChange={(e) =>
                  setNewMember({ ...newMember, name: e.target.value })
                }
                className="text-sm"
              />
              <Input
                placeholder="Email"
                type="email"
                value={newMember.email}
                onChange={(e) =>
                  setNewMember({ ...newMember, email: e.target.value })
                }
                className="text-sm"
              />
              <Input
                placeholder="Password"
                type="password"
                value={newMember.password}
                onChange={(e) =>
                  setNewMember({ ...newMember, password: e.target.value })
                }
                className="text-sm"
              />
              <Input
                placeholder="Confirm Password"
                type="password"
                value={newMember.confirmPassword}
                onChange={(e) =>
                  setNewMember({
                    ...newMember,
                    confirmPassword: e.target.value,
                  })
                }
                className="text-sm"
              />
              {formError && (
                <p className="text-red-500 text-xs sm:text-sm mb-2">{formError}</p>
              )}
              <Button
                onClick={handleAddMember}
                className="w-full bg-primary text-primary-foreground text-sm"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="team">
        <TabsList className="w-[210px] mb-4">
          <TabsTrigger value="team" className="flex-1 sm:flex-none text-sm">Evaluators</TabsTrigger>
          <TabsTrigger value="performance" className="flex-1 sm:flex-none text-sm">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="team">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {filteredTeam.length === 0 ? (
              <div className="col-span-full py-8 sm:py-10">
                <p className="text-xs sm:text-sm text-center text-muted-foreground">No evaluators found.</p>
              </div>
            ) : (
              filteredTeam.map((member) => (
                <Card key={member.id} className="relative">
                  {/* Dropdown Menu (3 dots) */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="absolute cursor-pointer top-3 sm:top-4 right-3 p-1 rounded-md hover:bg-muted">
                        <MoreVertical className="h-4 w-4 sm:h-5 sm:w-5 text-muted-foreground" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onClick={() => handleStatusChange(member.id, member.accountStatus)}
                        className="cursor-pointer text-xs sm:text-sm"
                      >
                        {member.accountStatus === "active" ? (
                          <>
                            <UserX className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                            Mark Inactive
                          </>
                        ) : (
                          <>
                            <UserCheck className="mr-2 h-3 w-3 sm:h-4 sm:w-4" />
                            Mark Active
                          </>
                        )}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Card content */}
                  <CardContent className="flex flex-col items-center text-center space-y-2 sm:space-y-3 pt-5 sm:pt-6 p-4 sm:p-6">
                    <div className="w-16 h-16 sm:w-20 sm:h-20 border-4 border-primary/50 rounded-full flex items-center justify-center bg-primary/20 text-xl sm:text-2xl font-bold text-primary">
                      {member?.username?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-base sm:text-lg font-semibold break-words">{member.username}</h3>
                      <p className="text-xs sm:text-sm text-muted-foreground break-all">{member.email}</p>
                    </div>
                    <Badge variant={"outline"} className="bg-primary/10 text-primary text-xs">
                      {member.accountStatus === "active" ? "Active" : "Inactive"}
                    </Badge>

                    <Button
                      className="w-full bg-primary text-primary-foreground hover:opacity-90 text-xs sm:text-sm"
                      disabled={member.accountStatus.toLowerCase() !== "active"}
                      onClick={() => {
                        setSelectedMember(member.id)
                        setAssignDialogOpen(true)
                      }}
                    >
                      Assign Report
                    </Button>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Performance Table */}
        <TabsContent value="performance">
          <div className="overflow-x-auto bg-card p-3 sm:p-4 rounded-lg border">
            <table className="w-full text-xs sm:text-sm">
              <thead>
                <tr className="text-left border-b">
                  {renderHeader("Name")}
                  {renderHeader("Reports Assigned", "reportsAssigned")}
                  {renderHeader("Reports Resolved", "reportsResolved")}
                  {renderHeader("Rewards Distributed", "totalRewardPoints")}
                </tr>
              </thead>
              <tbody>
                {sortedTeam.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="p-3 sm:p-4 text-center text-xs sm:text-sm text-muted-foreground"
                    >
                      No evaluators found.
                    </td>
                  </tr>
                ) : (
                  sortedTeam.map((member) => (
                    <tr key={member.id} className="border-b hover:bg-muted/50">
                      <td className="p-2 sm:p-3 break-words">{member.username}</td>
                      <td className="p-2 sm:p-3 whitespace-nowrap">{member.reportsAssigned}</td>
                      <td className="p-2 sm:p-3 whitespace-nowrap">{member.reportsResolved}</td>
                      <td className="p-2 sm:p-3 whitespace-nowrap">{member.totalRewardPoints} Points</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </TabsContent>
      </Tabs>

      {/* Assign Reports Dialog */}
      <Dialog open={assignDialogOpen} onOpenChange={setAssignDialogOpen}>
        <DialogContent className="max-w-[90vw] sm:max-w-md mx-4">
          <DialogHeader>
            <DialogTitle className="text-base sm:text-lg break-words">
              Assign Reports to{" "}
              {selectedMember &&
                members.find((m) => m.id === selectedMember)?.username}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-2 max-h-48 sm:max-h-60 overflow-y-auto pr-2">
            {reports.filter((r) => r.status.toLowerCase() === "open" &&
              (!r.handledBy || r.handledBy.length === 0)).map((report) => (
                <div
                  key={report.id}
                  className="flex items-center space-x-2 rounded-md border p-2 sm:p-3 cursor-pointer hover:bg-muted/50"
                  onClick={() => toggleReport(report.id)}
                >
                  <Checkbox
                    checked={selectedReports.includes(report.id)}
                    onCheckedChange={() => toggleReport(report.id)}
                    onClick={(e) => e.stopPropagation()}
                  />
                  <span className="text-xs sm:text-sm break-words flex-1">{report.title}</span>
                </div>
              ))}
          </div>

          <DialogFooter className="flex-col sm:flex-row gap-2 sm:gap-0">
            <Button
              variant="outline"
              onClick={() => {
                setSelectedReports([])
                setAssignDialogOpen(false)
              }}
              className="w-full sm:w-auto text-sm"
            >
              Cancel
            </Button>
            <Button
              className="bg-primary text-primary-foreground w-full sm:w-auto text-sm"
              disabled={selectedReports.length === 0 || assigning}
              onClick={handleAssign}
            >
              {assigning ? "Assigning..." : "Assign"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
