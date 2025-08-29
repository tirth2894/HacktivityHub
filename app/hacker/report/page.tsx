"use client";

import { useState } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  FileText,
  User,
  Calendar,
  Gift,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";

type Severity = "Low" | "Medium" | "High" | "Critical";

type Report = {
  id: string;
  title: string;
  hacker: string;
  date: Date;
  type: string;
  reward: number;
  severity: Severity;
};

export default function Page() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("date"); // default sorting
  const pageSize = 6;

  const reports: Report[] = [
    { id: "1", title: "SQL Injection in Login", hacker: "John Doe", date: new Date("2025-08-15"), type: "SQL Injection", reward: 500, severity: "High" },
    { id: "2", title: "Privilege Escalation in Dashboard", hacker: "Alice Smith", date: new Date("2025-08-20"), type: "Privilege Escalation", reward: 800, severity: "Critical" },
    { id: "3", title: "CSRF on Payment Page", hacker: "David Miller", date: new Date("2025-08-25"), type: "CSRF", reward: 300, severity: "Medium" },
    { id: "4", title: "XSS in Profile Section", hacker: "Sophia Taylor", date: new Date("2025-08-26"), type: "Cross-Site Scripting", reward: 450, severity: "High" },
    { id: "5", title: "Sensitive Data Exposure via API", hacker: "Michael Brown", date: new Date("2025-08-22"), type: "Sensitive Data Exposure", reward: 1200, severity: "Critical" },
    { id: "6", title: "IDOR in User Settings", hacker: "Emma Johnson", date: new Date("2025-08-19"), type: "IDOR", reward: 600, severity: "Medium" },
    { id: "7", title: "SSRF in File Upload", hacker: "Daniel Wilson", date: new Date("2025-08-21"), type: "SSRF", reward: 950, severity: "High" },
    { id: "8", title: "Open Redirect on Login", hacker: "Olivia Martinez", date: new Date("2025-08-23"), type: "Open Redirect", reward: 200, severity: "Low" },
    { id: "9", title: "Weak Password Reset Token", hacker: "Liam Anderson", date: new Date("2025-08-18"), type: "Authentication Bypass", reward: 700, severity: "Medium" },
    { id: "10", title: "RCE in Report Generator", hacker: "Ava Thompson", date: new Date("2025-08-27"), type: "Remote Code Execution", reward: 2500, severity: "Critical" },
    { id: "11", title: "Clickjacking on Settings Page", hacker: "Ethan Garcia", date: new Date("2025-08-16"), type: "Clickjacking", reward: 350, severity: "Low" },
    { id: "12", title: "Directory Traversal in File Viewer", hacker: "Isabella Martinez", date: new Date("2025-08-24"), type: "Directory Traversal", reward: 900, severity: "High" },
  ];

  const severityColors: Record<Severity, string> = {
    Low: "text-green-400 border border-green-400",
    Medium: "text-yellow-400 border border-yellow-400",
    High: "text-orange-400 border border-orange-400",
    Critical: "text-red-400 border border-red-400",
  };

  // Filtering
  const filteredReports = reports.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.hacker.toLowerCase().includes(search.toLowerCase()) ||
      r.type.toLowerCase().includes(search.toLowerCase())
  );

  // Sorting
  const sortedReports = [...filteredReports].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.date.getTime() - a.date.getTime();
      case "oldest":
        return a.date.getTime() - b.date.getTime();
      case "reward":
        return b.reward - a.reward;
      case "severity":
        const order: Severity[] = ["Low", "Medium", "High", "Critical"];
        return order.indexOf(b.severity) - order.indexOf(a.severity);
      default:
        return 0;
    }
  });

  const totalPages = Math.ceil(sortedReports.length / pageSize);
  const paginatedReports = sortedReports.slice(
    (page - 1) * pageSize,
    page * pageSize
  );

  return (
    <div className="px-6 max-w-4xl mx-auto space-y-6">
      <Card className="shadow-md border space-y-2 border-border/50">
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">
            <FileText className="h-5 w-5 text-primary" />
            Public Reports
          </CardTitle>

          <div className="flex items-center gap-3">
            <div className="flex flex-col space-y-2">
              {/* Search Input */}
              <Input
                placeholder="Search reports..."
                value={search}
                onChange={(e) => {
                  setPage(1);
                  setSearch(e.target.value);
                }}
                className="h-9 w-64"
              />

              {/* Sort Dropdown (shadcn Select) */}
              <div className="flex justify-end items-center gap-2 text-sm">
                <p className="text-muted-foreground text-sm">Sorted by :</p>
                <Select
                  defaultValue="newest"
                  value={sortBy}
                  onValueChange={(value: string) => {
                    setSortBy(value);
                    setPage(1);
                  }}
                >
                  <SelectTrigger className="h-9 w-40">
                    <SelectValue placeholder="Select" />
                  </SelectTrigger >
                  <SelectContent className="bg-card" >
                    <SelectItem value="newest">Newest</SelectItem>
                    <SelectItem value="oldest">Oldest</SelectItem>
                    <SelectItem value="reward">Reward</SelectItem>
                    <SelectItem value="severity">Severity</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {paginatedReports.map((report) => (
            <Link key={report.id} href={`report/${report.id}`}>
            <div
              key={report.id}
              className="bg-background border mb-2 border-border rounded-xl p-4 shadow-sm hover:border-primary/40 hover:bg-primary/5 transition-all duration-200 "
            >
              <div className="flex items-start justify-between">
                {/* Title + Type */}
                <div className="flex flex-col">
                  <h3 className="font-semibold text-base">{report.title}</h3>
                  <p className="text-sm text-muted-foreground">{report.type}</p>
                </div>

                {/* Severity */}
                <Badge
                  variant={"outline"}
                  className={`${severityColors[report.severity]} text-sm px-2 py-1 rounded-full flex items-center gap-1`}
                >
                  <ShieldAlert className="h-3 w-3" />
                  {report.severity}
                </Badge>
              </div>

              {/* Meta Info */}
              <div className="flex items-center gap-6 mt-3 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  {report.hacker}
                </div>
                <div className="flex items-center gap-2">
                  <Gift className="h-4 w-4" />
                  ${report.reward.toLocaleString()}
                </div>
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  {report.date.toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </div>
              </div>
            </div>
            </Link>
          ))}

          {/* Empty State */}
          {paginatedReports.length === 0 && (
            <p className="text-center text-muted-foreground text-sm">
              No reports found.
            </p>
          )}

          {/* Pagination */}
          <div className="flex items-center justify-center gap-4 pt-4">
            <Button
              variant="ghost"
              size="icon"
              disabled={page === 1}
              onClick={() => setPage((p) => p - 1)}
              className="h-8 w-8"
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
              className="h-8 w-8"
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
