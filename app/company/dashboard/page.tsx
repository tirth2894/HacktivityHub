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
import { useRouter } from "next/navigation";

type Program = {
  id: number;
  name: string;
  reports: number;
  rewardPaid: number;
  status: string;
  date: string;
};

export default function CompanyDashboard() {
  // Rewards Over Time (Area)
  const router = useRouter();
  const rewardsOverTime = [
    { month: "Jan", rewards: 2000 },
    { month: "Feb", rewards: 3000 },
    { month: "Mar", rewards: 1500 },
    { month: "Apr", rewards: 4000 },
    { month: "May", rewards: 2800 },
    { month: "Jun", rewards: 5000 },
  ];

  // Reports Status (Pie)
  const statusData = [
    { name: "Open", value: 45 },
    { name: "In Review", value: 30 },
    { name: "Resolved", value: 20 },
    { name: "Closed", value: 55 },
  ];

  // Severity Levels (Vertical Bar)
  const severityData = [
    { severity: "Critical", count: 15 },
    { severity: "High", count: 30 },
    { severity: "Medium", count: 45 },
    { severity: "Low", count: 20 },
  ];

  const topVulnerabilities = [
    { type: "RCE", count: 18 },
    { type: "SQLi", count: 14 },
    { type: "IDOR", count: 10 },
    { type: "CSRF", count: 8 },
    { type: "XSS", count: 12 },
    { type: "Open Redirect", count: 6 },
  ];

  const recentPrograms: Program[] = [
    { id: 1, name: "Payment API", reports: 12, rewardPaid: 3500, status: "Active", date: "2025-08-25" },
    { id: 2, name: "User Portal", reports: 8, rewardPaid: 2100, status: "Active", date: "2025-08-22" },
    { id: 3, name: "Admin Dashboard", reports: 15, rewardPaid: 5000, status: "Paused", date: "2025-08-18" },
    { id: 4, name: "Mobile App", reports: 6, rewardPaid: 1800, status: "Active", date: "2025-08-10" },
    { id: 5, name: "Public API", reports: 20, rewardPaid: 7500, status: "Active", date: "2025-08-02" },
  ];

  const [sortConfig, setSortConfig] = useState<{ key: keyof Program; direction: "asc" | "desc" } | null>(null);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const pageSize = 10;

  const requestSort = (key: keyof Program) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const renderHeader = (label: string, key: keyof Program, sortable = false) => (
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

  const sortedPrograms = [...recentPrograms].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    const order = direction === "asc" ? 1 : -1;
    if (a[key] < b[key]) return -1 * order;
    if (a[key] > b[key]) return 1 * order;
    return 0;
  });

  // Filter programs based on search term
  const filteredPrograms = sortedPrograms.filter(program =>
    program.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredPrograms.length / pageSize);
  const paginatedPrograms = filteredPrograms.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">Dashboard</h1>
      </div>

      {/* Row 1 */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Company Stats */}
        <Card className="border shadow-lg rounded-2xl p-6 flex flex-col justify-center items-center space-y-6 md:col-span-1">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Active Programs</p>
            <p className="text-4xl font-extrabold text-primary">12</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Reports Received</p>
            <p className="text-4xl font-bold text-primary">325</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Total Rewards Paid</p>
            <p className="text-4xl font-bold text-primary">25.6K</p>
          </div>
        </Card>

        {/* Analytics */}
        <Card className="shadow-lg rounded-2xl md:col-span-2">
          <CardHeader>
            <CardTitle>Analytics</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <Tabs defaultValue="vulns" className="h-full flex flex-col">
              <TabsList className="mb-4 flex justify-center gap-6 w-full flex-wrap">
                <TabsTrigger value="vulns">Top Vuln</TabsTrigger>
                <TabsTrigger value="rewards">Rewards</TabsTrigger>
                <TabsTrigger value="status">Reports Status</TabsTrigger>
                <TabsTrigger value="severity">Severity</TabsTrigger>
              </TabsList>

              {/* Top Vulns */}
              <TabsContent value="vulns" className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart layout="horizontal" data={topVulnerabilities}>
                    <XAxis dataKey="type" />
                    <YAxis />
                    <Tooltip contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--foreground)", padding: "0px 5px", fontSize: "13px" }} itemStyle={{ color: "var(--primary)", fontWeight: 500 }} />
                    <Bar dataKey="count" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </TabsContent>

              {/* Rewards - Area Chart */}
              <TabsContent value="rewards" className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={rewardsOverTime}>
                    <defs>
                      <linearGradient id="colorRewards" x1="0" y1="0" x2="0" y2="1">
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
                      dataKey="rewards"
                      stroke="var(--primary)"
                      fill="url(#colorRewards)"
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
                        <Cell
                          key={`cell-${index}`}
                          fill={`var(--chart-${index+1})`}
                        />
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

              {/* Severity - Vertical Bar Chart */}
              <TabsContent value="severity" className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart layout="vertical" data={severityData}>
                    <XAxis type="number" />
                    <YAxis type="category" dataKey="severity" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "var(--card)",
                        border: "1px solid var(--foreground)",
                        padding: "0px 5px",
                        fontSize: "13px",
                      }}
                      itemStyle={{ color: "var(--primary)", fontWeight: 500 }}
                    />
                    <Bar
                      dataKey="count"
                      radius={[0, 6, 6, 0]}
                      fill="var(--primary)"
                    >
                      {severityData.map((entry, index) => (
                        <Cell
                          key={`cell-${index}`}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Row 2 - Recent Programs */}
      <Card className="w-full">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-xl mb-2">Recent Programs</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search programs..."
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
            {filteredPrograms.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    {renderHeader("Sr No", "id")}
                    {renderHeader("Program Name", "name")}
                    {renderHeader("Reports", "reports", true)}
                    {renderHeader("Reward Paid", "rewardPaid", true)}
                    {renderHeader("Status", "status")}
                    {renderHeader("Date", "date", true)}
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {paginatedPrograms.map((program, i) => (
                    <TableRow key={program.id} className="cursor-pointer hover:bg-muted/50" onClick={() => router.push(`/company/programs/${program.id}`)}>
                      <TableCell>{(page - 1) * pageSize + i + 1}</TableCell>
                      <TableCell>
                          {program.name}
                      </TableCell>
                      <TableCell>{program.reports}</TableCell>
                      <TableCell className="text-green-600 font-medium">
                        {program.rewardPaid.toLocaleString()}
                      </TableCell>
                      <TableCell>{program.status}</TableCell>
                      <TableCell>{program.date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                {searchTerm ? "No programs found matching your search" : "No programs yet"}
              </div>
            )}
          </div>

          {/* Pagination */}
          {filteredPrograms.length > 0 && (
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
