"use client"

import { useState } from "react"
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

// Mock evaluator data
const initialTeam = [
  {
    id: 1,
    name: "Alice",
    email: "alice@gmail.com",
    status: "active",
    reportsReviewed: 52,
    reportsAssigned: 60,
    rewards: 1200,
  },
  {
    id: 2,
    name: "Bob",
    email: "bob@gmail.com",
    status: "inactive",
    reportsReviewed: 34,
    reportsAssigned: 40,
    rewards: 800,
  },
]

// Mock report data
const initialReports = [
  { id: "r1", title: "SQL Injection in Login", status: "open" },
  { id: "r2", title: "Privilege Escalation in Dashboard", status: "open" },
  { id: "r3", title: "XSS in Profile Section", status: "closed" },
  { id: "r4", title: "SSRF in File Upload", status: "open" },
  { id: "r11", title: "SQL Injection in Login", status: "open" },
  { id: "r12", title: "Privilege Escalation in Dashboard", status: "open" },
  { id: "r13", title: "XSS in Profile Section", status: "closed" },
  { id: "r14", title: "SSRF in File Upload", status: "open" },
  { id: "r21", title: "SQL Injection in Login", status: "open" },
  { id: "r22", title: "Privilege Escalation in Dashboard", status: "open" },
  { id: "r23", title: "XSS in Profile Section", status: "closed" },
  { id: "r24", title: "SSRF in File Upload", status: "open" },
  { id: "r31", title: "SQL Injection in Login", status: "open" },
  { id: "r32", title: "Privilege Escalation in Dashboard", status: "open" },
  { id: "r33", title: "XSS in Profile Section", status: "closed" },
  { id: "r34", title: "SSRF in File Upload", status: "open" },
]

export default function TeamPage() {
  const [team, setTeam] = useState(initialTeam)
  const [reports] = useState(initialReports)
  const [search, setSearch] = useState("")
  const [sortConfig, setSortConfig] = useState<{
    key: keyof typeof team[0]
    direction: "asc" | "desc"
  } | null>(null)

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

  // Filtering
  const filteredTeam = team.filter((member) => {
    return member.name.toLowerCase().includes(search.toLowerCase())
  })

  // Sorting
  const sortedTeam = [...filteredTeam].sort((a, b) => {
    if (!sortConfig) return 0
    const { key, direction } = sortConfig
    const order = direction === "asc" ? 1 : -1
    if (a[key] < b[key]) return -1 * order
    if (a[key] > b[key]) return 1 * order
    return 0
  })

  const requestSort = (key: keyof typeof team[0]) => {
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

  const renderHeader = (label: string, key?: keyof typeof team[0]) => (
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

  const handleAddMember = () => {
    if (!newMember.name || !newMember.email) return
    const newEntry = {
      id: team.length + 1,
      name: newMember.name,
      email: newMember.email,
      status: "active",
      reportsAssigned: 0,
      reportsReviewed: 0,
      rewards: 0,
    }
    setTeam([...team, newEntry])
    setNewMember({ name: "", email: "", password: "", confirmPassword: "" })
  }

  const handleDelete = (id: number) => {
    setTeam(team.filter((member) => member.id !== id))
  }

  const toggleReport = (reportId: string) => {
    setSelectedReports((prev) =>
      prev.includes(reportId)
        ? prev.filter((id) => id !== reportId)
        : [...prev, reportId]
    )
  }

  const handleAssign = () => {
    if (selectedMember && selectedReports.length > 0) {
      console.log("Assigning reports:", selectedReports, "to member:", selectedMember)
      // You can integrate backend call here
    }
    setSelectedReports([])
    setSelectedMember(null)
    setAssignDialogOpen(false)
  }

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
          <CardContent className="text-2xl font-bold">{team.length}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Active Evaluators</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {team.filter((m) => m.status === "active").length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Reports Reviewed</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {team.reduce((acc, m) => acc + m.reportsReviewed, 0)}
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

        <Dialog>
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
              <Button
                onClick={handleAddMember}
                className="w-full bg-primary text-primary-foreground"
              >
                Save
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
                      <button className="absolute top-4 right-3 p-1 rounded-md hover:bg-muted">
                        <MoreVertical className="h-5 w-5 text-muted-foreground" />
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        className="text-destructive"
                        onClick={() => handleDelete(member.id)}
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete
                      </DropdownMenuItem>
                      <DropdownMenuItem
                        onClick={() =>
                          setTeam((prev) =>
                            prev.map((m) =>
                              m.id === member.id
                                ? {
                                  ...m,
                                  status:
                                    m.status === "active" ? "inactive" : "active",
                                }
                                : m
                            )
                          )
                        }
                      >
                        {member.status === "active" ? (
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
                      {member.name.charAt(0)}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold">{member.name}</h3>
                      <p className="text-sm text-muted-foreground">{member.email}</p>
                    </div>
                    <Badge variant={"outline"} className="bg-primary/10 text-primary">
                      {member.status === "active" ? "Active" : "Inactive"}
                    </Badge>

                    <Button
                      className="w-full bg-primary text-primary-foreground hover:opacity-90"
                      disabled={member.status !== "active"}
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
                  {renderHeader("Reports Reviewed", "reportsReviewed")}
                  {renderHeader("Rewards Distributed", "rewards")}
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
                      <td className="p-2">{member.name}</td>
                      <td className="p-2">{member.reportsAssigned}</td>
                      <td className="p-2">{member.reportsReviewed}</td>
                      <td className="p-2">{member.rewards} Points</td>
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
                team.find((m) => m.id === selectedMember)?.name}
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
            {reports.filter((r) => r.status === "open").map((report) => (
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
              disabled={selectedReports.length === 0}
              onClick={handleAssign}
            >
              Assign
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
