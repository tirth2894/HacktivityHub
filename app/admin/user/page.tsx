"use client"

/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

import React, { useState, useEffect } from "react"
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





export default function UsersPage() {
  // const [users, setUsers] = useState(initialUsers)
  const [search, setSearch] = useState("")
  const [hoveredUser, setHoveredUser] = useState<number | null>(null)
  // simple typing for now — replace `any` with a proper interface if you want
  const [profileData, setProfileData] = useState<any>({
    totalReports: 0,
    count: 0,
    users: [],      // always present so .filter won't crash
    accountStatus: "",
    name: "",
    email: ""
  });

  const [stats, setStats] = useState({
    totalUsers: 0,
    hackerUsers: 0,
    companyUsers: 0,
    totalReports: 0,
    evaluatorUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    async function fetchAdminData() {
      try {
        setLoading(true);
        const res = await fetch("/api/admin/viewData");
        const data = await res.json();
        setProfileData(data);
        console.log(data)
        if (!res.ok) {
          console.error("Error fetching data:", data.error);
          setLoading(false);
          return;
        }

        const users = data.users || [];
        console.log("Fetched users:", users);
        const totalUsers = users.length - 1; // Exclude admin user
        const hackerUsers = users.filter((u: any) => u.role === "hacker").length;
        const companyUsers = users.filter((u: any) => u.role === "company").length;
        const evaluatorUsers = users.filter((u: any) => u.role === "evaluator").length;
        const totalReports = data.totalReports ?? users.reduce(
          (sum: number, u: any) => sum + (u.reportCount || 0),
          0
        );


        setStats({ totalUsers, hackerUsers, companyUsers, totalReports, evaluatorUsers });
        console.log("Admin stats:", { totalUsers, hackerUsers, companyUsers, totalReports, evaluatorUsers });
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchAdminData();
  }, []);
 

  const filteredUsers = (profileData.users || []).filter((user: any) =>
    (user.name || "").toLowerCase().includes(search.toLowerCase())
  );


  const hackers = filteredUsers.filter((u: any) => u.role.toLowerCase() === "hacker");
  const companies = filteredUsers.filter((u: any) => u.role.toLowerCase() === "company");
  const evaluators = filteredUsers.filter((u: any) => u.role.toLowerCase() === "evaluator");

  const handleUserStatusUpdate = async (userId: string, newStatus: string) => {
    try {
      console.log(`🔄 Updating user ${userId} to status ${newStatus}...`);
      const res = await fetch("/api/admin/updateUser", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId, status: newStatus }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Failed to update user status");
      }

      const result = await res.json();
      console.log("✅ User status updated:", result);
      return result;
    } catch (err) {
      console.error("❌ Error updating user:", err);
      throw err;
    }
  };



  const renderUserList = (list: any[]) => (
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
                className={`h-16 w-full cursor-pointer hover:bg-muted/30 transition-all duration-300 ${index !== list.length - 1 ? 'border-b' : ''
                  } ${hoveredUser === user.id ? 'bg-muted/20' : ''}`}
                onMouseEnter={() => setHoveredUser(user.id)}
                onMouseLeave={() => setHoveredUser(null)}
              >
                <div className="flex items-center h-full p-4">
                  <div className="flex-1 grid grid-cols-4 gap-4 items-center">
                    <div>
                      <p className="font-medium text-sm">{user.name}</p>
                      {/* <p className="text-xs text-muted-foreground">{user.email}</p> */}
                    </div>
                    <div>
                      <Badge variant="outline" className="text-xs">{user.role}</Badge>
                    </div>
                    <div>
                      <Badge
                        className={
                          user.accountStatus.toLowerCase() === "active"
                            ? "bg-green-100 text-green-700 text-xs"
                            : "bg-red-100 text-red-700 text-xs"
                        }
                      >
                        {user.accountStatus.toLowerCase() === "active" ? "Active" : "Inactive"}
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
                            onClick={async (e) => {
                              e.stopPropagation();

                              const newStatus =
                                user.accountStatus.toLowerCase() === "active" ? "inactive" : "active";

                              // 🔹 Optimistic UI update
                              setProfileData((prev: any) => {
                                const newUsers = (prev.users || []).map((u: any) =>
                                  u.id === user.id ? { ...u, accountStatus: newStatus } : u
                                );
                                return { ...prev, users: newUsers };
                              });

                              try {
                                await handleUserStatusUpdate(user.id, newStatus);
                              } catch (error) {
                                // 🔸 Rollback if API fails
                                setProfileData((prev: any) => {
                                  const newUsers = (prev.users || []).map((u: any) =>
                                    u.id === user.id
                                      ? {
                                        ...u,
                                        accountStatus:
                                          newStatus === "active" ? "inactive" : "active",
                                      }
                                      : u
                                  );
                                  return { ...prev, users: newUsers };
                                });
                              }
                            }}


                          >
                            {user.accountStatus.toLowerCase() === "active" ? (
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


const Loader = () => (
  <div className="flex flex-col items-center justify-center py-20">
    <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
    <p className="mt-4 text-muted-foreground text-lg">Loading User Details...</p>
  </div>
)
if (loading) return <Loader />
  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
        <h1 className="text-3xl text-primary font-bold">Users</h1>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Total Users</p>
            <p className="text-2xl font-bold">{stats.totalUsers}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Hackers</p>
            <p className="text-2xl font-bold">
              {stats.hackerUsers}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Companies</p>
            <p className="text-2xl font-bold">
              {stats.companyUsers}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">Evaluators</p>
            <p className="text-2xl font-bold">
              {stats.evaluatorUsers}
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
          <TabsTrigger value="evaluators">Evaluators</TabsTrigger>
        </TabsList>

        <TabsContent value="hackers">{renderUserList(hackers)}</TabsContent>
        <TabsContent value="companies">{renderUserList(companies)}</TabsContent>
        <TabsContent value="evaluators">{renderUserList(evaluators)}</TabsContent>

      </Tabs>
    </div>
  )
}
