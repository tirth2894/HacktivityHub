"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  FileText,
  User,
  Calendar,
  Gift,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

type ReportData = {
  month: string;
  reports: number;
};

type RewardData = {
  type: string;
  reward: number;
};


type Report = {
  id: string;
  title: string;
  hacker: string;
  date: Date;
  type: string;
  reward: number;
};

export default function HackerDashboard() {
  const [sortField, setSortField] = useState<"date" | "hacker" | "reward" | null>(null);
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 10;


  const reportsOverTime: ReportData[] = [
    { month: "Jan", reports: 4 },
    { month: "Feb", reports: 6 },
    { month: "Mar", reports: 3 },
    { month: "Apr", reports: 7 },
    { month: "May", reports: 5 },
    { month: "Jun", reports: 8 },
    { month: "Jul", reports: 6 },
    { month: "Aug", reports: 3 },
    { month: "Sep", reports: 2 },
    { month: "Oct", reports: 6 },
    { month: "Nov", reports: 8 },
    { month: "Dec", reports: 3 },
  ];

  const rewardDistribution: RewardData[] = [
    { type: "SQL Injection", reward: 1200 },
    { type: "Privilege Escalation", reward: 1500 },
    { type: "CSRF", reward: 600 },
    { type: "RCE", reward: 2500 },
    { type: "IDOR", reward: 900 },
  ];


  const reports: Report[] = [
    { id: "1", title: "SQL Injection in Login", hacker: "John Doe", date: new Date("2025-08-15"), type: "SQL Injection", reward: 500 },
    { id: "2", title: "Privilege Escalation in Dashboard", hacker: "Alice Smith", date: new Date("2025-08-20"), type: "Privilege Escalation", reward: 800 },
    { id: "3", title: "CSRF on Payment Page", hacker: "David Miller", date: new Date("2025-08-25"), type: "CSRF", reward: 300 },
    { id: "4", title: "XSS in Profile Section", hacker: "Sophia Taylor", date: new Date("2025-08-26"), type: "Cross-Site Scripting", reward: 450 },
    { id: "5", title: "Sensitive Data Exposure via API", hacker: "Michael Brown", date: new Date("2025-08-22"), type: "Sensitive Data Exposure", reward: 1200 },
    { id: "6", title: "IDOR in User Settings", hacker: "Emma Johnson", date: new Date("2025-08-19"), type: "IDOR", reward: 600 },
    { id: "7", title: "SSRF in File Upload", hacker: "Daniel Wilson", date: new Date("2025-08-21"), type: "SSRF", reward: 950 },
    { id: "8", title: "Open Redirect on Login", hacker: "Olivia Martinez", date: new Date("2025-08-23"), type: "Open Redirect", reward: 200 },
    { id: "9", title: "Weak Password Reset Token", hacker: "Liam Anderson", date: new Date("2025-08-18"), type: "Authentication Bypass", reward: 700 },
    { id: "10", title: "RCE in Report Generator", hacker: "Ava Thompson", date: new Date("2025-08-27"), type: "Remote Code Execution", reward: 2500 },
    { id: "11", title: "Clickjacking on Settings Page", hacker: "Ethan Garcia", date: new Date("2025-08-16"), type: "Clickjacking", reward: 350 },
    { id: "12", title: "Directory Traversal in File Viewer", hacker: "Isabella Martinez", date: new Date("2025-08-24"), type: "Directory Traversal", reward: 900 },
  ];

  // filter + sort
  const filteredReports = reports
    .filter(
      (r) =>
        r.title.toLowerCase().includes(search.toLowerCase()) ||
        r.hacker.toLowerCase().includes(search.toLowerCase()) ||
        r.type.toLowerCase().includes(search.toLowerCase())
    )
    .sort((a, b) => {
      if (!sortField) return 0;
      let valA: number | string;
      let valB: number | string;

      if (sortField === "date") {
        valA = a.date.getTime();
        valB = b.date.getTime();
      } else {
        valA = a[sortField];
        valB = b[sortField];
      }

      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

  // pagination
  const totalPages = Math.ceil(filteredReports.length / pageSize);
  const paginatedReports = filteredReports.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  const handleSort = (field: "date" | "hacker" | "reward") => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortOrder("asc");
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="grid gap-3 md:grid-cols-3">

        {/* Overview */}
        <Card className="border border-border/50 shadow-xl rounded-2xl h-full p-6 flex flex-col justify-center items-center space-y-6">
          {/* Rank */}
          <div className="flex flex-col justify-center items-center space-y-2">
            <p className="text-8xl font-extrabold text-primary tracking-tight drop-shadow-sm">
              #5
            </p>
            <p className="text-lg text-muted-foreground font-medium">Global Rank</p>
          </div>

          {/* Reputation */}
          <div className="flex flex-col justify-center items-center space-y-1">
            <p className="text-sm uppercase tracking-wide text-muted-foreground">Reputation</p>
            <p className="text-2xl font-bold text-primary">345</p>
          </div>

          {/* Rewards */}
          <div className="flex flex-col justify-center items-center space-y-1">
            <p className="text-sm uppercase tracking-wide text-muted-foreground">Reward Points</p>
            <p className="text-2xl font-bold text-primary">1321</p>
          </div>
        </Card>

        {/* Reports Over Time (Line Chart) */}
        <Card>
          <CardHeader>
            <CardTitle>Reports Over Time</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={reportsOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#303849a1" />
                <XAxis dataKey="month" stroke="var(--foreground)" />
                <YAxis stroke="var(--foreground)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--foreground)",
                    padding: "0px 5px",
                    fontSize: "13px"
                  }}
                  itemStyle={{
                    color: "var(--primary)",
                    fontWeight: 500,
                  }} />
                <Line
                  type="monotone"
                  dataKey="reports"
                  stroke="#10B981"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Reward Distribution (Bar Chart) */}
        <Card>
          <CardHeader>
            <CardTitle>Reward Distribution</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={rewardDistribution}
                  dataKey="reward"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#3B2F6"
                  label
                  stroke="none"
                >
                  {rewardDistribution.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={`var(--chart-${(index % 5) + 1})`} // cycle colors
                    />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--foreground)",
                    padding: "0px 5px",
                    fontSize: "13px"
                  }}
                  itemStyle={{
                    color: "var(--primary)",
                    fontWeight: 500,
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Public Reports */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-primary" />
            Public Reports
          </CardTitle>

          {/* Search */}
          <input
            type="text"
            placeholder="Search by title, type or hacker... "
            value={search}
            onChange={(e) => {
              setPage(1); // reset on search
              setSearch(e.target.value);
            }}
            className="h-8 w-64 text-sm focus:outline-none border-b border-[var(--primary)]"
          />
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <div className="max-h-[400px] overflow-y-auto">
              <Table className="border-separate border-spacing-y-3 ">
                <TableHeader className="bg-transparent sticky top-0 z-20">
                  <TableRow>
                    <TableHead>Sr no.</TableHead>
                    <TableHead>Title</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead
                      className="cursor-pointer select-none"
                      onClick={() => handleSort("hacker")}
                    >
                      <div className="flex items-center gap-1">
                        Hacker <ArrowUpDown className="h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none"
                      onClick={() => handleSort("reward")}
                    >
                      <div className="flex items-center gap-1">
                        Reward <ArrowUpDown className="h-4 w-4" />
                      </div>
                    </TableHead>
                    <TableHead
                      className="cursor-pointer select-none"
                      onClick={() => handleSort("date")}
                    >
                      <div className="flex items-center gap-1">
                        Date <ArrowUpDown className="h-4 w-4" />
                      </div>
                    </TableHead>
                  </TableRow>
                </TableHeader>

                <TableBody>
                  {paginatedReports.map((report, idx) => (
                    <TableRow key={idx} className="hover:bg-primary/10 transition rounded-lg">
                      <TableCell>2</TableCell>
                      <TableCell>{report.title}</TableCell>
                      <TableCell>{report.type}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <User className="h-4 w-4" />
                          {report.hacker}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Gift className="h-4 w-4" />
                          ${report.reward.toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          {report.date.toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Pagination */}
            <div className="flex items-center justify-center mt-4 gap-4">
              <Button
                variant="ghost"
                size="icon"
                disabled={page === 1}
                onClick={() => setPage((p) => p - 1)}
                className="h-8 w-8 cursor-pointer hover:bg-primary/20 transition"
              >
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <span className="text-sm">
                Page {page} of {totalPages}
              </span>

              <Button
                variant="ghost"
                size="icon"
                disabled={page === totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="h-8 w-8 cursor-pointer hover:bg-primary/20 transition"
              >
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
