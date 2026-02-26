"use client";

/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useEffect } from "react";
import {
  Card,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
// import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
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
  Award,
  ChevronLeft,
  ChevronRight,
  Shield,
} from "lucide-react";
import Link from "next/link";

type Severity = "Low" | "Medium" | "High" | "Critical";

type Report = {
  id: string;
  title: string;
  hackerNames: string[];
  createdAt: Date;
  bugType: string;
  companyName: string;
  rewardPoints: number;
  severity: Severity;
};

export default function Page() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("date"); // default sorting
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const pageSize = 6;

  useEffect(() => {
    const fetchReports = async () => {
      try {
        setLoading(true);
        const res = await fetch('/api/report/viewReport/');

        if (!res.ok) {
          throw new Error(`Error ${res.status}: ${await res.text()}`);
        }

        const data = await res.json();
        console.log(data)

        const formattedReports = data.map((report: any) => ({
          ...report,
          createdAt:
            report.createdAt?._seconds != null
              ? new Date(report.createdAt._seconds * 1000)
              : new Date(0), // fallback to Epoch start
          updatedAt:
            report.updatedAt?._seconds != null
              ? new Date(report.updatedAt._seconds * 1000)
              : new Date(0),
        }));

        setReports(formattedReports);

        console.log('Fetched reports:', formattedReports);
      } catch (err: any) {
        console.error('Failed to fetch reports:', err);
        setError(err.message || 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

 const currentReports = reports;

  const filteredReports = currentReports.filter(
    (r) =>
      r.title.toLowerCase().includes(search.toLowerCase()) ||
      r.hackerNames.some((name) =>
        name.toLowerCase().includes(search.toLowerCase())
      ) ||
      r.bugType.toLowerCase().includes(search.toLowerCase()) ||
      r.companyName.toLowerCase().includes(search.toLowerCase())
  );

  // Sorting
  const sortedReports = [...filteredReports].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return b.createdAt.getTime() - a.createdAt.getTime();
      case "oldest":
        return a.createdAt.getTime() - b.createdAt.getTime();
      case "reward":
        return b.rewardPoints - a.rewardPoints;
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
const Loader = () => (
  <div className="flex flex-col items-center justify-center py-20">
    <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
    <p className="mt-4 text-muted-foreground text-lg">Loading Reports...</p>
  </div>
)
if (loading) return <Loader />
  return (
    <div className="container p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">Reports</h1>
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

      {/* Tabs for Public Reports and My Reports */}
     {/* Public Reports list (single block, tabs removed) */}
<div className="space-y-4">
  {paginatedReports.map((report) => (
    <Link key={report.id} href={`report/${report.id}`}>
      <Card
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
          <p className="text-sm text-muted-foreground">{report.bugType}</p>
        </div>

        {/* Meta Info */}
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span>{report?.hackerNames?.join(", ") || "Unknown"}</span>
          </div>
          <div className="flex items-center gap-1">
            <Shield className="w-4 h-4" /> {report.companyName}
          </div>
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4" />
            <span className="font-medium">{report.rewardPoints?.toLocaleString()}</span>
          </div>
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4" />
            <span>
              {report.createdAt.toLocaleDateString("en-US", {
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

  {/* Empty State */}
  {paginatedReports.length === 0 && (
    <p className="text-center text-muted-foreground text-sm">
      No public reports found.
    </p>
  )}

  {/* Pagination */}
  {filteredReports.length > 0 && (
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
  )}
</div>

    </div>
  );
}
