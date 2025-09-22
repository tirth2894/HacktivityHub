"use client";

import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Calendar,
  Gift,
  ChevronLeft,
  ChevronRight,
  Shield,
  User,
  MoreVertical,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";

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

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([
    { id: "1", title: "SQL Injection in Login", company: "BugCorp", hacker: "John Doe", date: new Date("2025-08-15"), type: "SQL Injection", reward: 500, severity: "High" },
    { id: "2", title: "Privilege Escalation in Dashboard", company: "BugCorp", hacker: "Alice Smith", date: new Date("2025-08-20"), type: "Privilege Escalation", reward: 800, severity: "Critical" },
    { id: "3", title: "CSRF on Payment Page", company: "BugCorp", hacker: "David Miller", date: new Date("2025-08-25"), type: "CSRF", reward: 300, severity: "Medium" },
    { id: "4", title: "XSS in Profile Section", company: "BugCorp", hacker: "Sophia Taylor", date: new Date("2025-08-26"), type: "Cross-Site Scripting", reward: 450, severity: "High" },
    { id: "5", title: "Sensitive Data Exposure via API", company: "BugCorp", hacker: "Michael Brown", date: new Date("2025-08-22"), type: "Sensitive Data Exposure", reward: 1200, severity: "Critical" },
  ]);

  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("newest");

  const pageSize = 6;

  const filteredReports = reports.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.hacker.toLowerCase().includes(search.toLowerCase()) ||
      r.type.toLowerCase().includes(search.toLowerCase()) ||
      r.company.toLowerCase().includes(search.toLowerCase())
  );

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

  const handleDelete = (id: string) => {
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="container p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">Reports</h1>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 space-y-4 sm:space-y-0">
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
            <p className="text-muted-foreground">Sorted by:</p>
            <Select
              value={sortBy}
              onValueChange={(value: string) => {
                setSortBy(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-40">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent className="bg-card">
                <SelectItem value="newest">Newest</SelectItem>
                <SelectItem value="oldest">Oldest</SelectItem>
                <SelectItem value="reward">Reward</SelectItem>
                <SelectItem value="severity">Severity</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      {/* Reports List */}
      <div className="space-y-2">
        {paginatedReports.map((report) => (
          <Link key={report.id} href={`/admin/report/${report.id}`}>
            <Card className="relative mb-3 border rounded-xl p-4 shadow-sm hover:shadow-md transition-all duration-200 border-l-4 border-l-primary">
              {/* Dropdown Actions */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="absolute top-4 right-3 p-1 rounded-md hover:bg-muted">
                    <MoreVertical className="h-5 w-5 text-muted-foreground" />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  <DropdownMenuItem
                    className="text-destructive"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      handleDelete(report.id);
                    }}
                  >
                    <Trash2 className="mr-2 h-4 w-4" /> Delete
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Title + Severity */}
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <h3 className="font-semibold text-lg hover:text-primary cursor-pointer truncate">
                    {report.title}
                  </h3>
                  <Badge
                    variant={"outline"}
                    className={`${
                      report.severity === "Critical"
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
                </div>
              </div>

              {/* Meta Info */}
              <div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground">
                <div className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  <span>{report.hacker}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  <span>{report.company}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Gift className="h-4 w-4" />
                  <span className="font-medium">
                    ${report.reward.toLocaleString()}
                  </span>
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
            </Card>
          </Link>
        ))}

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
      </div>
    </div>
  );
}
