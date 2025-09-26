"use client";

import { useState, useEffect } from "react";
import {
  Card,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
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
import { Timestamp } from "firebase-admin/firestore";
/* eslint-disable @typescript-eslint/no-explicit-any */
type Severity = "Low" | "Medium" | "High" | "Critical";

type Report = {
  id: string;
  title: string;
  usernames?: string[];
  hackerName?: string[];
  createdAt: Date;
  type: string;
  company: string;
  rewardPoints: number;
  severity: Severity;
  programTitle: string;
  companyName: string;
  updatedAt: Timestamp;
};

export default function Page() {
  // function parseTimestamp(timestamp: any): string {
  //   if (
  //     typeof timestamp === 'object' &&
  //     timestamp !== null &&
  //     '_seconds' in timestamp
  //   ) {
  //     const date = new Date(timestamp._seconds * 1000); // Convert to JS Date
  //     return date.toLocaleString(); // Or .toDateString(), etc.
  //   }

  //   return 'Not resolved yet';
  // }
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("date"); // default sorting
  const [activeTab, setActiveTab] = useState("public");
  const pageSize = 6;
  const [reports, setReports] = useState<Report[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const [error, setError] = useState('');
  const [hackerReports, setHackerReports] = useState<Report[]>([]);
  
  useEffect(() => {
      const fetchReports = async () => {
        try {
          const res = await fetch('/api/report/viewReport/viewHackerReports');
  
          if (!res.ok) {
            throw new Error(`Error ${res.status}: ${await res.text()}`);
          }
  
         const data = await res.json();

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

          setHackerReports(formattedReports);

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
  
  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch('/api/report/viewReport');

        if (!res.ok) {
          const { message } = await res.json();
          throw new Error(message || 'Failed to fetch public reports');
        }

        const data = await res.json();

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

        console.log(data);
      } catch (err: any) {
        setError(err.message || 'Something went wrong');
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);
  function getReporterName(report: Partial<Report>): string {
  if (Array.isArray(report.usernames)) {
    return report.usernames.join(', ');
  }
  if (typeof report.hackerName === 'string') {
    return report.hackerName;
  }
  return 'Unknown';
}

  const activeReports = activeTab === "my reports" ? (hackerReports || []) : reports;

  const filteredReports = activeReports.filter((r) =>
    r.title?.toLowerCase().includes(search.toLowerCase()) ||
    r.type?.toLowerCase().includes(search.toLowerCase()) ||
    r.companyName?.toLowerCase().includes(search.toLowerCase()) ||
    (Array.isArray(r.usernames) &&
      r.usernames.some((username) =>
        username?.toLowerCase().includes(search.toLowerCase())
      ))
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
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-2">
          <TabsTrigger value="public">Public Reports</TabsTrigger>
          <TabsTrigger value="my reports">My Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="public" className="space-y-4">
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
                    <p className="text-sm text-muted-foreground">{report.type}</p>
                  </div>

                  {/* Meta Info */}
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <span>{getReporterName(report)}</span>

                    </div>
                    <div className="flex items-center gap-1">
                      <Shield className="w-4 h-4" /> {report.companyName}
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4" />
                      <span className="font-medium">{report.rewardPoints}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>{report.createdAt?.toLocaleString()}</span>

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
        </TabsContent>

        <TabsContent value="my reports" className="space-y-4">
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
                    <p className="text-sm text-muted-foreground">{report.type}</p>
                  </div>

                  {/* Meta Info */}
                  <div className="flex items-center gap-6 text-sm text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      <span>{report.hackerName}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Shield className="w-4 h-4" /> {report.companyName}
                    </div>
                    <div className="flex items-center gap-2">
                      <Award className="h-4 w-4" />
                      <span className="font-medium">{report.rewardPoints}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4" />
                      <span>
                        {/* {new Date(report.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })} */}
                        {report.updatedAt?.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}

            {/* Empty State */}
            {paginatedReports.length === 0 && (
              <p className="text-center text-muted-foreground text-sm">
                No reports found.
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
        </TabsContent>
      </Tabs>
    </div>
  );
}
