"use client"
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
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
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { ArrowUpDown, Trash2 } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { MoreVertical, UserX, UserCheck } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Checkbox } from "@/components/ui/checkbox"



export default function TeamPage() {
  // const [team, setTeam] = useState(initialTeam)
  // const [reports] = useState(initialReports)
  const [search, setSearch] = useState("")
  const [sortConfig, setSortConfig] = useState<{
    key: keyof any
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
  const [selectedMember, setSelectedMember] = useState<number | null>(null)
  const [selectedReports, setSelectedReports] = useState<string[]>([])
  const [members, setMembers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [reports, setReports] = useState<any[]>([])
  const [addDialogOpen, setAddDialogOpen] = useState(false)
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [assigning, setAssigning] = useState(false);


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
    } finally {
      setLoading(false)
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
    } finally {
      setLoading(false);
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
    const order = direction === "asc" ? 1 : -1;

    const valA = a[key] ?? 0;
    const valB = b[key] ?? 0;

    // Convert numeric strings to numbers for sorting
    const aNum = isNaN(Number(valA)) ? valA : Number(valA);
    const bNum = isNaN(Number(valB)) ? valB : Number(valB);

    if (aNum < bNum) return -1 * order;
    if (aNum > bNum) return 1 * order;
    return 0;
  });

  const requestSort = (key: keyof typeof members[0]) => {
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

  const renderHeader = (label: string, key?: keyof typeof members[0]) => (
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

  // const handleDeleteEvaluator = async (memberId: string) => {
  //   if (!confirm("Are you sure you want to delete this evaluator?")) return;

  //   try {
  //     const res = await fetch("/api/evaluators/updateTeam", {
  //       method: "POST",
  //       headers: { "Content-Type": "application/json" },
  //       body: JSON.stringify({
  //         evaluatorId: memberId,
  //         newStatus: "deleted",
  //       }),
  //       credentials: "include",
  //     });

  //     const data = await res.json();
  //     if (!res.ok) {
  //       console.error("Error deleting evaluator:", data.error);
  //       return;
  //     }

  //     setMembers((prev) => prev.filter((m) => m.id !== memberId));
  //   } catch (error) {
  //     console.error("Error deleting evaluator:", error);
  //   }
  // };

  // if (loading) return <p>Loading team members...</p>

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-3xl text-primary font-bold">Evaluators</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Evaluators</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{members?.length}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Evaluators</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {members?.filter((m) => m.accountStatus === "active").length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Reports Resolved</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {members?.reduce((acc, m) => acc + m.reportsResolved, 0)}
          </CardContent>
        </Card>
      </div>

      {/* Search + Add */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <Input
          placeholder="Search evaluator..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-56"
        />

        <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:opacity-90">
              + Add Evaluator
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add Evaluator</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Input
                placeholder="Full Name"
                value={newMember.name}
                onChange={(e) =>
                  setNewMember({ ...newMember, name: e.target.value })
                }
              />
              <Input
                placeholder="Email"
                type="email"
                value={newMember.email}
                onChange={(e) =>
                  setNewMember({ ...newMember, email: e.target.value })
                }
              />
              <Input
                placeholder="Password"
                type="password"
                value={newMember.password}
                onChange={(e) =>
                  setNewMember({ ...newMember, password: e.target.value })
                }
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
              />
              {formError && (
                <p className="text-red-500 text-sm mb-2">{formError}</p>
              )}
              <Button
                onClick={handleAddMember}
                className="w-full bg-primary text-primary-foreground"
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
        <TabsList className="">
          <TabsTrigger value="team">Evaluators</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="team">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTeam.length === 0 ? (
              <div className="col-span-full py-10 ">
                <p className="text-sm text-center text-muted-foreground">No evaluators found.</p>
              </div>
            ) : (
              filteredTeam.map((member) => (
                <Card key={member.id} className="relative">
                  {/* Dropdown Menu (3 dots) */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="absolute cursor-pointer top-4 right-3 p-1 rounded-md hover:bg-muted">
                        <MoreVertical className="h-5 w-5 text-muted-foreground" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {/* <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDeleteEvaluator(member.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem> */}
                      <DropdownMenuItem
                        onClick={() => handleStatusChange(member.id, member.accountStatus)}
                        className="cursor-pointer"
                      >
                        {member.accountStatus === "active" ? (
                          <>
                            <UserX className="mr-2 h-4 w-4" />
                            Mark Inactive
                          </>
                        ) : (
                          <>
                            <UserCheck className="mr-2 h-4 w-4" />
                            Mark Active
                          </>
                        )}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>

                  {/* Card content */}
                  <CardContent className="flex flex-col items-center text-center space-y-3 pt-6">
                    <div className="w-20 h-20 border-4 border-primary/50 rounded-full flex items-center justify-center bg-primary/20 text-2xl font-bold text-primary">
                      {member?.username?.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">{member.username}</h3>
                      <p className="text-sm text-muted-foreground">{member.email}</p>
                    </div>
                    <Badge variant={"outline"} className="bg-primary/10 text-primary">
                      {member.accountStatus === "active" ? "Active" : "Inactive"}
                    </Badge>

                    <Button
                      className="w-full bg-primary text-primary-foreground hover:opacity-90"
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
          <div className="overflow-x-auto bg-card p-4">
            <table className="w-full text-sm">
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
                      colSpan={3}
                      className="p-4 text-center text-sm text-muted-foreground"
                    >
                      No evaluators found.
                    </td>
                  </tr>
                ) : (
                  sortedTeam.map((member) => (
                    <tr key={member.id} className="border-b">
                      <td className="p-2">{member.username}</td>
                      <td className="p-2">{member.reportsAssigned}</td>
                      <td className="p-2">{member.reportsResolved}</td>
                      <td className="p-2">{member.totalRewardPoints} Points</td>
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
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              Assign Reports to   {" "}
              {selectedMember &&
                members.find((m) => m.id === selectedMember)?.username}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
            {reports.filter((r) => r.status.toLowerCase() === "open" &&
              (!r.handledBy || r.handledBy.length === 0)).map((report) => (
                <div
                  key={report.id}
                  className="flex items-center space-x-2 rounded-md border p-2 cursor-pointer hover:bg-muted/50"
                  onClick={() => toggleReport(report.id)}
                >
                  <Checkbox
                    checked={selectedReports.includes(report.id)}
                    onCheckedChange={() => toggleReport(report.id)}
                    onClick={(e) => e.stopPropagation()} // prevent double toggle when clicking checkbox
                  />
                  <span>{report.title}</span>
                </div>
              ))}
          </div>


          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setSelectedReports([])
                setAssignDialogOpen(false)
              }}
            >
              Cancel
            </Button>
            <Button
              className="bg-primary text-primary-foreground"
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
