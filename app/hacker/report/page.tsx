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
  User,
  Calendar,
  Gift,
  ChevronLeft,
  ChevronRight,
  Shield,
} from "lucide-react";
import Link from "next/link";

type Severity = "Low" | "Medium" | "High" | "Critical";

type Report = {
  id: string;
  title: string;
  hacker: string;
  date: Date;
  type: string;
  company: string;
  reward: number;
  severity: Severity;
};

export default function Page() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("date"); // default sorting
  const pageSize = 6;

  const reports: Report[] = [
    { id: "1", title: "SQL Injection in Login", company: "BugCorp", hacker: "John Doe", date: new Date("2025-08-15"), type: "SQL Injection", reward: 500, severity: "High" },
    { id: "2", title: "Privilege Escalation in Dashboard", company: "BugCorp", hacker: "Alice Smith", date: new Date("2025-08-20"), type: "Privilege Escalation", reward: 800, severity: "Critical" },
    { id: "3", title: "CSRF on Payment Page", company: "BugCorp", hacker: "David Miller", date: new Date("2025-08-25"), type: "CSRF", reward: 300, severity: "Medium" },
    { id: "4", title: "XSS in Profile Section", company: "BugCorp", hacker: "Sophia Taylor", date: new Date("2025-08-26"), type: "Cross-Site Scripting", reward: 450, severity: "High" },
    { id: "5", title: "Sensitive Data Exposure via API", company: "BugCorp", hacker: "Michael Brown", date: new Date("2025-08-22"), type: "Sensitive Data Exposure", reward: 1200, severity: "Critical" },
    { id: "6", title: "IDOR in User Settings", company: "BugCorp", hacker: "Emma Johnson", date: new Date("2025-08-19"), type: "IDOR", reward: 600, severity: "Medium" },
    { id: "7", title: "SSRF in File Upload", company: "BugCorp", hacker: "Daniel Wilson", date: new Date("2025-08-21"), type: "SSRF", reward: 950, severity: "High" },
    { id: "8", title: "Open Redirect on Login", company: "BugCorp", hacker: "Olivia Martinez", date: new Date("2025-08-23"), type: "Open Redirect", reward: 200, severity: "Low" },
    { id: "9", title: "Weak Password Reset Token", company: "BugCorp", hacker: "Liam Anderson", date: new Date("2025-08-18"), type: "Authentication Bypass", reward: 700, severity: "Medium" },
    { id: "10", title: "RCE in Report Generator", company: "BugCorp", hacker: "Ava Thompson", date: new Date("2025-08-27"), type: "Remote Code Execution", reward: 2500, severity: "Critical" },
    { id: "11", title: "Clickjacking on Settings Page", company: "BugCorp", hacker: "Ethan Garcia", date: new Date("2025-08-16"), type: "Clickjacking", reward: 350, severity: "Low" },
    { id: "12", title: "Directory Traversal in File Viewer", company: "BugCorp", hacker: "Isabella Martinez", date: new Date("2025-08-24"), type: "Directory Traversal", reward: 900, severity: "High" },
  ];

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
    <div className="container p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">Public Reports</h1>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 space-y-4 sm:space-y-0">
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
      <Card className="shadow-md border space-y-2 border-border/50">
        <CardHeader className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg font-semibold">

          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          {paginatedReports.map((report) => (
            <Link key={report.id} href={`report/${report.id}`}>
              <div
                className="relative hover:text-primary mb-3 border rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 border-l-4 border-l-primary"
              >
                {/* Severity Badge Top Right */}
                <Badge
                  variant="outline"
                  className={`absolute top-3 right-3 px-3 py-1 rounded-full text-sm ${report.severity === "Critical"
                    ? "text-red-500 border-red-500"
                    : report.severity === "High"
                      ? "text-orange-500 border-orange-500"
                      : report.severity === "Medium"
                        ? "text-yellow-400 border-yellow-400"
                        : "text-green-400 border-green-400"
                    }`}
                >
                  {report.severity}
                </Badge>

                {/* Title & Type */}
                <div className="flex flex-col mb-3">
                  <h3 className="font-semibold text-lg">{report.title}</h3>
                  <p className="text-sm text-muted-foreground">{report.type}</p>
                </div>

                {/* Meta Info */}
                <div className="flex items-center gap-6 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <User className="h-4 w-4" />
                    <span>{report.hacker}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Shield className="w-4 h-4" /> {report.company}
                  </div>
                  <div className="flex items-center gap-2">
                    <Gift className="h-4 w-4" />
                    <span className="font-medium">${report.reward.toLocaleString()}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <span>
                      {report.date.toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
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
