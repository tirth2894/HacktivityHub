"use client";
/* eslint-disable @typescript-eslint/no-unused-vars */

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
  X
} from "lucide-react";
import Link from "next/link";
import { useSession } from "next-auth/react"
/* eslint-disable @typescript-eslint/no-explicit-any */

type FirestoreTimestamp = {
  _seconds: number
  _nanoseconds: number
}
export interface Report {
  id: string;

  title?: string;
  description?: string;
  stepsToReproduce?: string;

  severity: Severity;
  status?: "Open" | "Resolved" | "Closed" | string;
  bugType?: string;

  rewardPoints?: number;
  reputationChange?: number;

  companyName?: string;
  programId: string;
  programName?: string;

  hackerNames: string[];
  hackerIds: string[];

  affectedEndpoints?: string[];
  evidence?: string[];

  handledBy?: string[];
  isPublic?: boolean;

  createdAt?: Date;
  updatedAt?: Date;
}

type Severity = "Low" | "Medium" | "High" | "Critical";


const toDate = (value?: Date | FirestoreTimestamp): Date => {
  if (!value) return new Date(0);

  if (value instanceof Date) {
    return value;
  }

  return new Date(value._seconds * 1000);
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

   const { data: session, status } = useSession()
  
    const id = session?.user?.id as string
  
    console.log("Viewing profile:", session?.user?.id)
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [sortBy, setSortBy] = useState("date"); // default sorting
  const [activeTab, setActiveTab] = useState("public");
  const pageSize = 6;
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [hackerReports, setHackerReports] = useState<Report[]>([]);

  const [summaryModal, setSummaryModal] = useState<{
  open: boolean;
  summary: string;
  loading: boolean;
}>({ open: false, summary: "", loading: false });

const fetchSummary = async (e: React.MouseEvent, report: Report) => {
  e.preventDefault();
  e.stopPropagation();
  setSummaryModal({ open: true, summary: "", loading: true });
  try {
    const res = await fetch("http://127.0.0.1:8000/generate-summary", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: report.title ?? "",
        bugType: report.bugType ?? "",
        description: report.description ?? "",
        stepsToReproduce: report.stepsToReproduce ?? "",
      }),
    });
    const data = await res.json();
    console.log(data)
    setSummaryModal({ open: true, summary: data.summary, loading: false });
  } catch {
    setSummaryModal({ open: true, summary: "Could not generate summary.", loading: false });
  }
};

  useEffect(() => {
      if (!id) return;
    const fetchReports = async () => {
      try {
        const res = await fetch(`/api/report/viewReport/viewHackerReports/${id}`);

        if (!res.ok) {
          throw new Error(`Error ${res.status}: ${await res.text()}`);
        }

        const data = await res.json();

        const formattedReports = data.map((report: Report) => ({
          ...report,
          createdAt: toDate(report.createdAt),
          updatedAt: toDate(report.updatedAt),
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
  }, [id]);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch('/api/report/viewReport');

        if (!res.ok) {
          const { message } = await res.json();
          throw new Error(message || 'Failed to fetch public reports');
        }

        const data = await res.json();
        console.log(data)

        const formattedReports = data.map((report: Report) => ({
          ...report,
          createdAt: toDate(report.createdAt),
          updatedAt: toDate(report.updatedAt),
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
  function getReporterName(report: Report): string {
    if (Array.isArray(report.hackerNames) && report.hackerNames.length > 0) {
      return report.hackerNames.join(', ');
    }
    if (typeof report.hackerNames === 'string') {
      return report.hackerNames;
    }
    return 'Unknown';
  }

  const activeReports = activeTab === "my reports" ? (hackerReports || []) : reports;

  const filteredReports = activeReports.filter((r) =>
    r.title?.toLowerCase().includes(search.toLowerCase()) ||
    r.bugType?.toLowerCase().includes(search.toLowerCase()) ||
    r.companyName?.toLowerCase().includes(search.toLowerCase()) ||
    (Array.isArray(r.hackerNames) &&
      r.hackerNames.some((name) =>
        name?.toLowerCase().includes(search.toLowerCase())
      ))
  );

  // Sorting
  const sortedReports = [...filteredReports].sort((a, b) => {
    switch (sortBy) {
      case "newest":
        return Number(b.createdAt) - Number(a.createdAt);

      case "oldest":
        return Number(a.createdAt) - Number(b.createdAt);

      case "reward":
        return (b.rewardPoints ?? 0) - (a.rewardPoints ?? 0);

      case "severity": {
        const order: Severity[] = ["Low", "Medium", "High", "Critical"];
        return order.indexOf(b.severity) - order.indexOf(a.severity);
      }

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
   <div className="container p-3 sm:p-4 lg:p-6 max-w-5xl mx-auto space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-3 sm:space-y-0">
        <h1 className="text-2xl sm:text-3xl text-primary font-bold">Reports</h1>
        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 space-y-3 sm:space-y-0">
          {/* Search Input */}
          <Input
            placeholder="Search reports..."
            value={search}
            onChange={(e) => {
              setPage(1);
              setSearch(e.target.value);
            }}
            className="h-9 w-full sm:w-64 text-sm"
          />
          <div className="flex justify-between sm:justify-end items-center gap-2 text-xs sm:text-sm">
            <p className="text-muted-foreground whitespace-nowrap">Sorted by:</p>
            <Select
              defaultValue="newest"
              value={sortBy}
              onValueChange={(value: string) => {
                setSortBy(value);
                setPage(1);
              }}
            >
              <SelectTrigger className="h-9 w-full sm:w-40 text-sm">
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

      {/* Tabs for Public Reports and My Reports */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="mb-2 md:w-[250px] w-auto">
          <TabsTrigger value="public" className="flex-1 sm:flex-none text-sm">Public Reports</TabsTrigger>
          <TabsTrigger value="my reports" className="flex-1 sm:flex-none text-sm">My Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="public" className="space-y-3 sm:space-y-4">
          <div className="space-y-3 sm:space-y-4">
            {paginatedReports.map((report) => (
              <Link key={report.id} href={`report/${report.id}`}>
                <Card
                  className="relative hover:text-primary mb-3 border rounded-xl p-3 sm:p-4 shadow-sm hover:shadow-md transition-all duration-200 border-l-4 border-l-primary"
                >
                  {/* Severity Badge Top Right */}
                  <Badge
                    variant="outline"
                    className="absolute top-2 sm:top-3 right-2 sm:right-3 px-2 sm:px-3 py-0.5 sm:py-1 rounded-full text-xs sm:text-sm text-primary border-primary"
                  >
                    {report.severity}
                  </Badge>

                  {/* Title & Type */}
                  <div className="flex flex-col mb-2 sm:mb-3 pr-20 sm:pr-24">
                    <h3 className="font-semibold text-base sm:text-lg break-words">{report.title}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground truncate">{report.bugType}</p>
                  </div>

                  {/* Meta Info */}
                  <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <User className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                      <span className="truncate max-w-[100px] sm:max-w-none">{getReporterName(report)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Shield className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="truncate max-w-[100px] sm:max-w-none">{report.companyName}</span>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2">
                      <Award className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                      <span className="font-medium">{report.rewardPoints}</span>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2">
                      <Calendar className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                      <span className="truncate">{report.createdAt?.toLocaleString()}</span>
                    </div>
                    <button
                      onClick={(e) => fetchSummary(e, report)}
                      className="text-xs text-primary underline hover:opacity-70 whitespace-nowrap"
                    >
                      View Summary
                    </button>
                  </div>
                </Card>
              </Link>
            ))}

            {/* Empty State */}
            {paginatedReports.length === 0 && (
              <p className="text-center text-muted-foreground text-xs sm:text-sm py-8">
                No public reports found.
              </p>
            )}

            {/* Pagination */}
            {filteredReports.length > 0 && (
              <div className="flex items-center justify-center gap-3 sm:gap-4 pt-4">
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="h-8 w-8"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <span className="text-xs sm:text-sm">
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

        <TabsContent value="my reports" className="space-y-3 sm:space-y-4">
          <div className="space-y-3 sm:space-y-4">
            {paginatedReports.map((report) => (
              <Link key={report.id} href={`report/${report.id}`}>
                <Card
                  className="relative hover:text-primary mb-3 border rounded-xl p-3 sm:p-4 shadow-sm hover:shadow-md transition-all duration-200 border-l-4 border-l-primary"
                >
                  {/* Severity Badge Top Right */}
                  <Badge
                    className="absolute top-2 sm:top-3 right-2 sm:right-3 text-xs sm:text-sm px-2 py-0.5 sm:py-1 bg-primary/10 text-primary font-medium"
                  >
                    {report.severity}
                  </Badge>

                  {/* Title & Type */}
                  <div className="flex flex-col mb-2 sm:mb-3 pr-20 sm:pr-24">
                    <h3 className="font-semibold text-base sm:text-lg break-words">{report.title}</h3>
                    <p className="text-xs sm:text-sm text-muted-foreground truncate">{report.bugType}</p>
                  </div>

                  {/* Meta Info */}
                  <div className="flex flex-wrap items-center gap-3 sm:gap-6 text-xs sm:text-sm text-muted-foreground">
                    <div className="flex items-center gap-1 sm:gap-2">
                      <User className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                      <span className="truncate max-w-[100px] sm:max-w-none">{getReporterName(report)}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Shield className="w-3 h-3 sm:w-4 sm:h-4 flex-shrink-0" />
                      <span className="truncate max-w-[100px] sm:max-w-none">{report.companyName}</span>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2">
                      <Award className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                      <span className="font-medium">{report.rewardPoints}</span>
                    </div>
                    <div className="flex items-center gap-1 sm:gap-2">
                      <Calendar className="h-3 w-3 sm:h-4 sm:w-4 flex-shrink-0" />
                      <span className="truncate">
                        {report.updatedAt?.toLocaleString()}
                      </span>
                    </div>
                     <button
                      onClick={(e) => fetchSummary(e, report)}
                      className="text-xs text-primary underline hover:opacity-70 whitespace-nowrap"
                    >
                      View Summary
                    </button>
                  </div>
                </Card>
              </Link>
            ))}

            {/* Empty State */}
            {paginatedReports.length === 0 && (
              <p className="text-center text-muted-foreground text-xs sm:text-sm py-8">
                No reports found.
              </p>
            )}

            {/* Pagination */}
            {filteredReports.length > 0 && (
              <div className="flex items-center justify-center gap-3 sm:gap-4 pt-4">
                <Button
                  variant="ghost"
                  size="icon"
                  disabled={page === 1}
                  onClick={() => setPage((p) => p - 1)}
                  className="h-8 w-8"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <span className="text-xs sm:text-sm">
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
      {/* Summary Modal */}
      {summaryModal.open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center backdrop-blur-sm bg-black/40">
          <div className="bg-card rounded-2xl shadow-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-primary">AI Summary</h2>
              <button onClick={() => setSummaryModal({ open: false, summary: "", loading: false })}>
                <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>
            {summaryModal.loading ? (
              <div className="flex items-center justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
              </div>
            ) : (
              <p className="text-sm text-foreground leading-relaxed">{summaryModal.summary}</p>
            )}
          </div>
        </div>
      )}
    </div>
    
  );
  
}

