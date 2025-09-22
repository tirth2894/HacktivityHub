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
import { ArrowUpDown, Trash2, MoreVertical, UserX, UserCheck } from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"

// Mock user data (Hackers & Companies)
const initialUsers = [
  {
    id: 1,
    name: "Alice Johnson",
    email: "alice@hackermail.com",
    type: "Hacker",
    status: "active",
    reports: 12,
  },
  {
    id: 2,
    name: "BugCorp Ltd",
    email: "contact@bugcorp.com",
    type: "Company",
    status: "inactive",
    reports: 8,
  },
  {
    id: 3,
    name: "Ethan Smith",
    email: "ethan@hackers.net",
    type: "Hacker",
    status: "active",
    reports: 5,
  },
  {
    id: 4,
    name: "SecureSoft Inc",
    email: "info@securesoft.com",
    type: "Company",
    status: "active",
    reports: 14,
  },
]

export default function UsersPage() {
  const [users, setUsers] = useState(initialUsers)
  const [search, setSearch] = useState("")
  const [sortConfig, setSortConfig] = useState<{
    key: keyof typeof users[0]
    direction: "asc" | "desc"
  } | null>(null)

  const [newUser, setNewUser] = useState({
    name: "",
    email: "",
    type: "Hacker",
  })

  // Filtering
  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase())
  )

  const hackers = filteredUsers.filter((u) => u.type === "Hacker")
  const companies = filteredUsers.filter((u) => u.type === "Company")

  // Sorting
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    if (!sortConfig) return 0
    const { key, direction } = sortConfig
    const order = direction === "asc" ? 1 : -1
    if (a[key] < b[key]) return -1 * order
    if (a[key] > b[key]) return 1 * order
    return 0
  })

  const requestSort = (key: keyof typeof users[0]) => {
    let direction: "asc" | "desc" = "asc"
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc"
    }
    setSortConfig({ key, direction })
  }

  const renderHeader = (label: string, key?: keyof typeof users[0]) => (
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

  const handleAddUser = () => {
    if (!newUser.name || !newUser.email) return
    const newEntry = {
      id: users.length + 1,
      name: newUser.name,
      email: newUser.email,
      type: newUser.type,
      status: "active",
      reports: 0,
    }
    setUsers([...users, newEntry])
    setNewUser({ name: "", email: "", type: "Hacker" })
  }

  const handleDelete = (id: number) => {
    setUsers(users.filter((user) => user.id !== id))
  }

  const renderUserCards = (list: typeof users) => (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {list.length === 0 ? (
        <div className="col-span-full py-10">
          <p className="text-sm text-center text-muted-foreground">
            No users found.
          </p>
        </div>
      ) : (
        list.map((user) => (
          <Card key={user.id} className="relative">
            {/* Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="absolute top-4 right-3 p-1 rounded-md hover:bg-muted">
                  <MoreVertical className="h-5 w-5 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => handleDelete(user.id)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
                <DropdownMenuItem
                  onClick={() =>
                    setUsers((prev) =>
                      prev.map((u) =>
                        u.id === user.id
                          ? {
                              ...u,
                              status: u.status === "active" ? "inactive" : "active",
                            }
                          : u
                      )
                    )
                  }
                >
                  {user.status === "active" ? (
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

            {/* Card Content */}
            <CardContent className="flex flex-col items-center text-center space-y-3 pt-6">
              <div className="w-20 h-20 border-4 border-primary/50 rounded-full flex items-center justify-center bg-primary/20 text-2xl font-bold text-primary">
                {user.name.charAt(0)}
              </div>
              <div>
                <h3 className="text-lg font-semibold">{user.name}</h3>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
              <Badge variant={"outline"} className="bg-primary/10 text-primary">
                {user.type} - {user.status === "active" ? "Active" : "Inactive"}
              </Badge>
            </CardContent>
          </Card>
        ))
      )}
    </div>
  )

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-3xl text-primary font-bold">Users</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">{users.length}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Hackers</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {users.filter((u) => u.type === "Hacker").length}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium">Companies</CardTitle>
          </CardHeader>
          <CardContent className="text-2xl font-bold">
            {users.filter((u) => u.type === "Company").length}
          </CardContent>
        </Card>
      </div>

      {/* Search + Add */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <Input
          placeholder="Search user..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-56"
        />

        <Dialog>
          <DialogTrigger asChild>
            <Button className="bg-primary text-primary-foreground hover:opacity-90">
              + Add User
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Add User</DialogTitle>
            </DialogHeader>
            <div className="space-y-3">
              <Input
                placeholder="Full Name"
                value={newUser.name}
                onChange={(e) => setNewUser({ ...newUser, name: e.target.value })}
              />
              <Input
                placeholder="Email"
                type="email"
                value={newUser.email}
                onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
              />
              <select
                className="w-full border rounded-md p-2"
                value={newUser.type}
                onChange={(e) => setNewUser({ ...newUser, type: e.target.value })}
              >
                <option value="Hacker">Hacker</option>
                <option value="Company">Company</option>
              </select>
              <Button
                onClick={handleAddUser}
                className="w-full bg-primary text-primary-foreground"
              >
                Save
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="hackers">
        <TabsList>
          <TabsTrigger value="hackers">Hackers</TabsTrigger>
          <TabsTrigger value="companies">Companies</TabsTrigger>
        </TabsList>

        {/* Hacker Cards */}
        <TabsContent value="hackers">{renderUserCards(hackers)}</TabsContent>

        {/* Company Cards */}
        <TabsContent value="companies">{renderUserCards(companies)}</TabsContent>
      </Tabs>
    </div>
  )
}
