"use client"

import React, { useState } from "react"
import {
  Card,
  CardContent,
} from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import {
  MoreVertical,
  UserX,
  UserCheck,
} from "lucide-react"
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from "@/components/ui/dropdown-menu"
import { Badge } from "@/components/ui/badge"


// Mock user data
const initialUsers = [
  {
    id: 1,
    name: "Alice Johnson",
    email: "alice@hackermail.com",
    type: "Hacker",
    status: "active",
    reports: 12,
    notApplicableReports: 3,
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
    notApplicableReports: 1,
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
  const [hoveredUser, setHoveredUser] = useState<number | null>(null)

  const filteredUsers = users.filter((user) =>
    user.name.toLowerCase().includes(search.toLowerCase())
  )

  const hackers = filteredUsers.filter((u) => u.type === "Hacker")
  const companies = filteredUsers.filter((u) => u.type === "Company")

  
  const renderUserList = (list: typeof users) => (
    <div className="space-y-2">
      {list.length === 0 ? (
        <div className="text-center p-6 text-muted-foreground bg-muted/20 rounded-lg">
          No users found.
        </div>
      ) : (
        <div className="border rounded-lg overflow-hidden">
          {/* Table Headers */}
          <div className="bg-muted/30 border-b p-4">
            <div className="grid grid-cols-4 gap-4 font-semibold text-sm">
              <div>User Details</div>
              <div>Type</div>
              <div>Status</div>
              <div className="text-center">Actions</div>
            </div>
          </div>
          {/* Table Body */}
          {list.map((user, index) => (
            <div key={user.id} className="relative">
              {/* Main Row */}
              <div
                className={`h-16 w-full cursor-pointer hover:bg-muted/30 transition-all duration-300 ${
                  index !== list.length - 1 ? 'border-b' : ''
                } ${hoveredUser === user.id ? 'bg-muted/20' : ''}`}
                onMouseEnter={() => setHoveredUser(user.id)}
                onMouseLeave={() => setHoveredUser(null)}
              >
                <div className="flex items-center h-full p-4">
                  <div className="flex-1 grid grid-cols-4 gap-4 items-center">
                    <div>
                      <p className="font-medium text-sm">{user.name}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                    <div>
                      <Badge variant="outline" className="text-xs">{user.type}</Badge>
                    </div>
                    <div>
                      <Badge
                        className={
                          user.status === "active"
                            ? "bg-green-100 text-green-700 text-xs"
                            : "bg-red-100 text-red-700 text-xs"
                        }
                      >
                        {user.status === "active" ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    <div 
                      className="flex justify-center relative z-10"
                      onClick={(e) => {
                        e.stopPropagation();
                      }}
                    >
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button 
                            variant="ghost" 
                            size="sm" 
                            className="opacity-60 hover:opacity-100 hover:bg-muted/50"
                            onClick={(e) => {
                              e.stopPropagation();
                            }}
                          >
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="z-50">
                          <DropdownMenuItem
                            onClick={(e) => {
                              e.stopPropagation();
                              setUsers((prev) =>
                                prev.map((u) =>
                                  u.id === user.id
                                    ? {
                                        ...u,
                                        status: u.status === "active" ? "inactive" : "active",
                                      }
                                    : u
                                )
                              );
                            }}
                          >
                            {user.status === "active" ? (
                              <>
                                <UserX className="mr-2 h-4 w-4" /> Mark Inactive
                              </>
                            ) : (
                              <>
                                <UserCheck className="mr-2 h-4 w-4" /> Mark Active
                              </>
                            )}
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>
                </div>
              </div>

            
            </div>
          ))}
        </div>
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
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Users</p>
            <p className="text-2xl font-bold">{users.length}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Hackers</p>
            <p className="text-2xl font-bold">
              {users.filter((u) => u.type === "Hacker").length}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Companies</p>
            <p className="text-2xl font-bold">
              {users.filter((u) => u.type === "Company").length}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Search */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <Input
          placeholder="Search user..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-56"
        />
      </div>

      {/* Tabs */}
      <Tabs defaultValue="hackers">
        <TabsList>
          <TabsTrigger value="hackers">Hackers</TabsTrigger>
          <TabsTrigger value="companies">Companies</TabsTrigger>
        </TabsList>

        <TabsContent value="hackers">{renderUserList(hackers)}</TabsContent>
        <TabsContent value="companies">{renderUserList(companies)}</TabsContent>
      </Tabs>
    </div>
  )
}
