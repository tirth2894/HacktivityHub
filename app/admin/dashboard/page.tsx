"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import {
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Area,
  AreaChart,
  Bar,
  Cell,
  Pie,
  BarChart,
  PieChart,
} from "recharts";
import { ArrowUpDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useMemo } from "react";

type UserData = {
  id: number;
  name: string;
  role: string;
  reports: number;
  status: string;
  joined: string;
  createdAt: string;
};
 const MONTH_NAMES = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
  ];

export default function AdminDashboard() {

 
  const [profileData, setProfileData] = useState<any>({
    totalReports: 0,
    count: 0,
    users: [],      // always present so .filter won't crash
    accountStatus: "",
    name: "",
    email: ""
  });
  const [users, setUsers] = useState<any[]>([]);
  const usersOverTime = useMemo(() => {
    if (!users || users.length === 0) return [];

    const counts: Record<string, number> = {};
    const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

    users.forEach((u: any) => {
      if (!u.createdAt) return;

      let date: Date;

      // Handle both Firestore Timestamp or string date
      if (u.createdAt._seconds) {
        date = new Date(u.createdAt._seconds * 1000);
      } else {
        date = new Date(u.createdAt);
      }

      if (isNaN(date.getTime())) return;

      const month = MONTH_NAMES[date.getMonth()];
      const year = date.getFullYear();
      const key = `${month} ${year}`;

      counts[key] = (counts[key] || 0) + 1;
    });

    const sorted = Object.entries(counts)
      .sort((a, b) => {
        const [am, ay] = a[0].split(" ");
        const [bm, by] = b[0].split(" ");
        const dateA = new Date(`${am} 1, ${ay}`);
        const dateB = new Date(`${bm} 1, ${by}`);
        return dateA.getTime() - dateB.getTime();
      })
      .map(([month, users]) => ({ month, users }));

    return sorted;
  }, [users]);

  const [stats, setStats] = useState({
    totalUsers: 0,
    hackerUsers: 0,
    companyUsers: 0,
    totalReports: 0,
    evaluatorUsers: 0,
  });
  const [loading, setLoading] = useState(true);
  const [reports, setReports] = useState([]);

  const [reportStats, setReportStats] = useState({
    totalReports: 0,
    openReports: 0,
    resolvedReports: 0,
    pendingReports: 0,
  });
  console.log("Report stats:", reportStats);
  const statusData = useMemo(() => {
    if (!reports || reports.length === 0) return [];

    // Count reports by status (case insensitive)
    const counts: Record<string, number> = {};

    reports.forEach((r: any) => {
      const status = (r.status || "unknown").toLowerCase();
      counts[status] = (counts[status] || 0) + 1;
    });

    // Capitalize the first letter of each status for the chart label
    return Object.entries(counts).map(([status, value]) => ({
      name: status.charAt(0).toUpperCase() + status.slice(1),
      value,
    }));
  }, [reports]);

  const reportsData = useMemo(() => {
    if (!reports || reports.length === 0) return [];

    const counts: Record<string, number> = {};

    reports.forEach((r: any) => {
      if (!r.createdAt) return;

      let date: Date;

      // 🔹 Convert Firestore Timestamp or string to JS Date
      // 🔹 Convert Firestore Timestamp or string to JS Date
      if (r.createdAt._seconds) {
        date = new Date(r.createdAt._seconds * 1000); // Firestore Timestamp with underscore
      } else {
        date = new Date(r.createdAt); // normal string or ISO date
      }


      if (isNaN(date.getTime())) return; // skip invalid dates

      const month = MONTH_NAMES[date.getMonth()];
      const year = date.getFullYear();
      const key = `${month} ${year}`; // e.g. "Jan 2025"

      counts[key] = (counts[key] || 0) + 1;
    });

    // 🔹 Sort by actual chronological order
    const sorted = Object.entries(counts)
      .sort((a, b) => {
        const [am, ay] = a[0].split(" ");
        const [bm, by] = b[0].split(" ");
        const dateA = new Date(`${am} 1, ${ay}`);
        const dateB = new Date(`${bm} 1, ${by}`);
        return dateA.getTime() - dateB.getTime();
      })
      .map(([month, count]) => ({ month, count }));

    return sorted;
  }, [reports]);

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
        setUsers(users);
        console.log("Fetched users:", users);
        const totalUsers = users.length - 1;// Exclude admin user
        const hackerUsers = users.filter((u: any) => u.role === "hacker").length;
        const companyUsers = users.filter((u: any) => u.role === "company").length;
        const evaluatorUsers = users.filter((u: any) => u.role === "evaluator").length;
        const totalReports = users.reduce(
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


  useEffect(() => {
    async function fetchAdminReports() {
      try {
        setLoading(true);
        const res = await fetch("/api/admin/viewReports");
        const data = await res.json();

        if (!res.ok) {
          console.error("Error fetching reports:", data.error);
          setLoading(false);
          return;
        }

        // Set reports in state
        setReports(data.reports || []);
        console.log("Fetched reports:", data.reports);

        // Optional stats (if you want dashboard info)
        const totalReports = data.reports.length;
        const openReports = data.reports.filter((r: any) => r.status === "open").length;
        const resolvedReports = data.reports.filter((r: any) => r.status === "resolved").length;
        const pendingReports = data.reports.filter((r: any) => r.status === "pending").length;

        setReportStats({
          totalReports,
          openReports,
          resolvedReports,
          pendingReports,
        });

        console.log("Report stats:", { totalReports, openReports, resolvedReports, pendingReports });
      } catch (error) {
        console.error("Fetch error:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchAdminReports();
  }, []);


  const [sortConfig, setSortConfig] = useState<{ key: keyof UserData; direction: "asc" | "desc" } | null>(null);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const pageSize = 10;

  const requestSort = (key: keyof UserData) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const renderHeader = (label: string, key: keyof UserData, sortable = false) => (
    <TableHead
      className={sortable ? "cursor-pointer select-none" : ""}
      onClick={sortable ? () => requestSort(key) : undefined}
    >
      <div className="flex items-center gap-1">
        {label}
        {sortable && <ArrowUpDown className="w-4 h-4 ml-1 opacity-60 inline-block" />}
      </div>
    </TableHead>
  );

  const sortedUsers = [...users].sort((a, b) => {
    if (!sortConfig) return 0;

    const { key, direction } = sortConfig;
    const order = direction === "asc" ? 1 : -1;

    let valA = a[key];
    let valB = b[key];

    // handle report count
    if (key === "reports") {
      valA = a.reportCount || 0;
      valB = b.reportCount || 0;
    }

    // handle joined date
    if (key === "joined" || key === "createdAt") {
      valA = new Date(a.createdAt || 0);
      valB = new Date(b.createdAt || 0);
    }

    if (valA < valB) return -1 * order;
    if (valA > valB) return 1 * order;
    return 0;
  });


  // Filter users based on search term
  const filteredUsers = sortedUsers.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  const paginatedUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize);

 if (loading) {
    return (
      <div className="flex justify-center items-center h-64 text-muted-foreground">
        Loading details...
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">Admin Dashboard</h1>
      </div>

      {/* Row 1 */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Admin Stats */}
        <Card className="border shadow-lg rounded-2xl p-6 flex flex-col justify-center items-center space-y-6 md:col-span-1">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Total Users</p>
            <p className="text-4xl font-extrabold text-primary">{stats.totalUsers}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Reports Submitted</p>
            <p className="text-4xl font-bold text-primary">{stats.totalReports}</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Active Programs</p>
            <p className="text-4xl font-bold text-primary">{profileData.totalPrograms}</p>
          </div>
        </Card>

        {/* Analytics */}
        <Card className="shadow-lg rounded-2xl md:col-span-2">
          <CardHeader>
            <CardTitle>Analytics</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <Tabs defaultValue="reports" className="h-full flex flex-col">
              <TabsList className="mb-4 flex justify-center gap-6 w-full flex-wrap">
                <TabsTrigger value="reports">Reports</TabsTrigger>
                <TabsTrigger value="users">New Users</TabsTrigger>
                <TabsTrigger value="status">Report Status</TabsTrigger>
              </TabsList>

              {/* Reports - Bar Chart */}
              {/* Reports - Bar Chart (Reports per Month) */}
              <TabsContent value="reports" className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reportsData} margin={{ top: 10, right: 20, left: 0, bottom: 10 }}>
                    <XAxis dataKey="month" />
                    <YAxis allowDecimals={false} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--foreground)",
                        padding: "0px 5px",
                        fontSize: "13px",
                      }}
                      itemStyle={{ color: "var(--primary)", fontWeight: 500 }}
                    />
                    <Bar dataKey="count" fill="var(--primary)" radius={[6, 6, 0, 0]}>
                      {reportsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </TabsContent>


              {/* New Users - Area Chart */}
              <TabsContent value="users" className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={usersOverTime}>
                    <defs>
                      <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10B981" stopOpacity={1} />
                        <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--foreground)",
                        padding: "0px 5px",
                        fontSize: "13px",
                      }}
                      itemStyle={{ color: "var(--primary)", fontWeight: 500 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="users"
                      stroke="var(--primary)"
                      fill="url(#colorUsers)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </TabsContent>

              {/* Reports Status - Pie Chart */}
              <TabsContent value="status" className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusData}
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      dataKey="value"
                      label
                      stroke="var(--card)"
                    >
                      {statusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={`var(--chart-${index + 1})`} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--foreground)",
                        padding: "0px 5px",
                        fontSize: "13px",
                      }}
                      itemStyle={{ color: "var(--primary)", fontWeight: 500 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </TabsContent>


            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Row 2 - Recent Users */}
      <Card className="w-full">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-xl mb-2">Recent 7 Days Users</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search users..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="pl-10 w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            {filteredUsers.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    {renderHeader("Sr No", "id")}
                    {renderHeader("Name", "name")}
                    {renderHeader("Role", "role")}
                    {renderHeader("Reports", "reports", true)}
                    {renderHeader("Status", "status")}
                    {renderHeader("Joined", "joined", true)}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedUsers.map((user, i) => (
                    <TableRow key={user.id}>
                      <TableCell>{(page - 1) * pageSize + i + 1}</TableCell>
                      <TableCell>{user.name}</TableCell>
                      <TableCell>{user.role}</TableCell>
                      <TableCell>{user.reportCount}</TableCell>
                      <TableCell>{user.accountStatus}</TableCell>
                      <TableCell>{user.createdAt}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                {searchTerm ? "No users found matching your search" : "No users yet"}
              </div>
            )}
          </div>

          {/* Pagination */}
          {filteredUsers.length > 0 && (
            <div className="flex items-center justify-center gap-4 pt-4">
              <Button variant="ghost" size="icon" disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="h-8 w-8">
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <span className="text-sm">
                Page {page} of {totalPages}
              </span>
              <Button variant="ghost" size="icon" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="h-8 w-8">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
