"use client";

import { useState } from "react";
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
import { ArrowUpDown, ChevronLeft, ChevronRight, Search} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type UserData = {
  id: number;
  name: string;
  role: string;
  reports: number;
  status: string;
  joined: string;
};

export default function AdminDashboard() {
  // Reports per User (Bar)
  const reportsData = [
    { month: "June 2025", reports: 40 },
    { month: "July 2025", reports: 25 },
    { month: "August 2025", reports: 60 },
    { month: "September 2025", reports: 35 },
  ];

  // New Users Over Time (Area)
  const usersOverTime = [
    { month: "Jan", users: 120 },
    { month: "Feb", users: 200 },
    { month: "Mar", users: 150 },
    { month: "Apr", users: 300 },
    { month: "May", users: 250 },
    { month: "Jun", users: 400 },
  ];

  // Report Status (Pie)
  const statusData = [
    { name: "Open", value: 45 },
    { name: "In Review", value: 30 },
    { name: "Resolved", value: 20 },
    { name: "Closed", value: 55 },
  ];

  const recentUsers: UserData[] = [
    { id: 1, name: "Alice Johnson", role: "Hacker", reports: 12, status: "Active", joined: "2025-08-25" },
    { id: 2, name: "BugCorp Ltd", role: "Company", reports: 8, status: "Active", joined: "2025-08-22" },
    { id: 3, name: "Ethan Smith", role: "Hacker", reports: 15, status: "Suspended", joined: "2025-08-18" },
    { id: 4, name: "SecureSoft", role: "Company", reports: 6, status: "Active", joined: "2025-08-10" },
    { id: 5, name: "Jane Doe", role: "Hacker", reports: 20, status: "Active", joined: "2025-08-02" },
  ];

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

  const sortedUsers = [...recentUsers].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    const order = direction === "asc" ? 1 : -1;
    if (a[key] < b[key]) return -1 * order;
    if (a[key] > b[key]) return 1 * order;
    return 0;
  });

  // Filter users based on search term
  const filteredUsers = sortedUsers.filter(user =>
    user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.role.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredUsers.length / pageSize);
  const paginatedUsers = filteredUsers.slice((page - 1) * pageSize, page * pageSize);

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
            <p className="text-4xl font-extrabold text-primary">163</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Reports Submitted</p>
            <p className="text-4xl font-bold text-primary">450</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Active Programs</p>
            <p className="text-4xl font-bold text-primary">18</p>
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
              <TabsContent value="reports" className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={reportsData}>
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
                    <Bar dataKey="reports" fill="var(--primary)" radius={[6, 6, 0, 0]} />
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
                        <Cell key={`cell-${index}`} fill={`var(--chart-${index+1})`} />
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
                      <TableCell>{user.reports}</TableCell>
                      <TableCell>{user.status}</TableCell>
                      <TableCell>{user.joined}</TableCell>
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
