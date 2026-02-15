"use client";

/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useEffect } from "react";
import { useCallback } from "react";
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
  Label,
} from "recharts";
import { ArrowUpDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";


// Evaluator user
export interface Evaluator {
  id: string
  username: string
  email: string
  role: "evaluator"
}

// Company info
export interface Company {
  id: string
}

// Stats summary
export interface EvaluatorStats {
  totalPrograms: number
  totalReports: number
  reportsReceived: number
  rewardsPaid: number
}

interface FirestoreTimestamp {
  _seconds: number
  _nanoseconds: number
}
// Program as USED IN UI (date already formatted)
export interface ProgramAPI {
  id: string
  name: string
  reportCount: number
  rewardPaid: number
  status: string
  date?: FirestoreTimestamp
}

export interface Program {
  id: string
  name: string
  reportCount: number
  rewardPaid: number
  status: string
  date: string // ALWAYS a string in UI
  avatar?: string
}


// Final member state stored in React
export interface Member {
  evaluator: Evaluator
  company: Company
  stats: EvaluatorStats
  programs: Program[]
}


export interface BugTypeStat {
  bugType: string
  count: number
}
export interface StatusStat {
  name: string
  value: number
}
export interface SeverityStat {
  severity: string
  count: number
}

export interface Report {
  id: string
  title: string
  description: string
  bugType?: string
  severity?: "low" | "medium" | "high" | "critical" | string
  status?: string

  affectedEndpoints?: string[]
  stepsToReproduce?: string
  evidence?: any[]

  hackerIds?: string[]
  hackerName?: string
  hackerNames?: string[]

  handledBy?: string[]
  programId?: string
  programName?: string

  rewardPoints?: number
  reputationChange?: number
  isPublic?: boolean

  createdAt?: FirestoreTimestamp
  updatedAt?: FirestoreTimestamp
}

export default function CompanyDashboard() {
  // Rewards Over Time (Area)
  const rewardsOverTime = [
    { month: "Jan", rewards: 2000 },
    { month: "Feb", rewards: 3000 },
    { month: "Mar", rewards: 1500 },
    { month: "Apr", rewards: 4000 },
    { month: "May", rewards: 2800 },
    { month: "Jun", rewards: 5000 },
  ];



  const [sortConfig, setSortConfig] = useState<{ key: keyof Program; direction: "asc" | "desc" } | null>(null);
  const [page, setPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [member, setMember] = useState<Member | null>(null)
  const [topVulnerabilities, setTopVulnerabilities] = useState<BugTypeStat[]>([]);
  const [statusData, setStatusData] = useState<StatusStat[]>([]);
  const [severityData, setSeverityData] = useState<SeverityStat[]>([]);
  const pageSize = 10;

  const fetchProfile = async () => {
    try {
      const res = await fetch("/api/evaluator/viewEvaluator", {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
        cache: "no-store",
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData.error || "Failed to fetch evaluator data");
      }

      const data = await res.json();
      console.log("Fetched evaluator:", data);

      // Safely handle programs array
      const formattedPrograms: Program[] = Array.isArray(data.programs)
        ? data.programs.map((p: ProgramAPI) => ({
          id: p.id ?? "",
          name: p.name ?? "",
          reportCount: p.reportCount ?? 0,
          rewardPaid: p.rewardPaid ?? 0,
          status: p.status ?? "",
          date: p.date?._seconds
            ? new Date(p.date._seconds * 1000).toLocaleDateString("en-IN", {
              timeZone: "Asia/Kolkata",
            })
            : "—",
        }))
        : [];



      // Store everything (stats + programs)
      setMember({
        evaluator: data.evaluator,
        company: data.company,
        stats: data.stats,
        programs: formattedPrograms,
      });
    } catch (err) {
      console.error("Error fetching evaluator:", err);
    }
  };
  // Call once on mount
  useEffect(() => {
    fetchProfile()
  }, [])

  const processBugTypes = (data: Report[]): BugTypeStat[] => {
    const bugTypeCount: Record<string, number> = {};
    data.forEach((report) => {
      const type = report.bugType || "Unknown";
      bugTypeCount[type] = (bugTypeCount[type] || 0) + 1;
    });
    return Object.entries(bugTypeCount).map(([bugType, count]) => ({ bugType, count }));
  };
  // ---- Process Rewards Over Time ----


  const processStatusData = (data: Report[]): StatusStat[] => {
    const statusCount: Record<string, number> = {};
    data.forEach((report) => {
      const status = report.status || "Unknown";
      statusCount[status] = (statusCount[status] || 0) + 1;
    });
    return Object.entries(statusCount).map(([name, value]) => ({ name, value }));
  };

  // ---- 4. Process Severity ----
  const processSeverityData = (data: Report[]): SeverityStat[] => {
    const severityCount: Record<string, number> = {};
    data.forEach((report) => {
      const severity = report.severity?.toLowerCase() || "Unknown";
      severityCount[severity] = (severityCount[severity] || 0) + 1;
    });
    return Object.entries(severityCount).map(([severity, count]) => ({ severity, count }));
  };
  //  const fetchReports = async () => {
  //   try {
  //     const res = await fetch('/api/report/viewReport/viewCompanyReports');
  //     const data = await res.json();
  //     setReports(data);
  //     console.log(data);

  //     setTopVulnerabilities(processBugTypes(data));
  //     // setStatusData(processStatusData(data));
  //     // setSeverityData(processSeverityData(data));




  //   } catch (err) {
  //     console.error("Error fetching reports:", err);
  //   }
  // };
  const fetchReports = useCallback(async () => {
    try {
      const res = await fetch("/api/report/viewReport/viewEvaluatorReports/", {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });

      if (!res.ok) {
        console.error("Failed to fetch evaluator reports:", res.statusText);
        return;
      }

      const data = await res.json();
      console.log("Fetched evaluator reports:", data);

      const reportArray = Array.isArray(data.reports) ? data.reports : [];
      console.log("Processed report array:", reportArray);

      setTopVulnerabilities(processBugTypes(reportArray));
      setStatusData(processStatusData(reportArray));
      setSeverityData(processSeverityData(reportArray));
    } catch (error) {
      console.error("Error fetching evaluator reports:", error);
    }
  }, []); // add dependencies if you use variables from outer scope

  useEffect(() => {
    fetchReports();
  }, [fetchReports]); //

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
 const programsSource: Program[] = member?.programs ?? [];


  const sortedPrograms = [...programsSource].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    const order = direction === "asc" ? 1 : -1;

    // handle numeric and string keys
    const av = (a[key] as any) ?? "";
    const bv = (b[key] as any) ?? "";

    if (typeof av === "number" && typeof bv === "number") {
      return (av - bv) * order;
    }
    if (av < bv) return -1 * order;
    if (av > bv) return 1 * order;
    return 0;
  });

  // Filter programs based on search term
  const filteredPrograms = sortedPrograms.filter(program =>
    program.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.max(1, Math.ceil(filteredPrograms.length / pageSize));
  const paginatedPrograms = filteredPrograms.slice((page - 1) * pageSize, page * pageSize);

  return (
    <div className="p-3 sm:p-4 lg:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
      {/* Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
        <h1 className="text-2xl sm:text-3xl text-primary font-bold">Dashboard</h1>
      </div>

      {/* Row 1 */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-3">
        {/* Company Stats */}
        <Card className="border shadow-lg rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row lg:flex-col justify-center items-center gap-4 sm:gap-6 lg:gap-6 lg:col-span-1">
          <div className="text-center flex-1 sm:flex-1 lg:flex-none w-full sm:w-auto">
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Total Programs</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary">
              {member?.stats?.totalPrograms || 0}
            </p>
          </div>
          <div className="text-center flex-1 sm:flex-1 lg:flex-none w-full sm:w-auto">
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Reports Received</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary">
              {member?.stats?.reportsReceived || 0}
            </p>
          </div>
          <div className="text-center flex-1 sm:flex-1 lg:flex-none w-full sm:w-auto">
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Total Rewards Paid</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary">
              {member?.stats?.rewardsPaid || 0}
            </p>
          </div>
        </Card>

        {/* Analytics */}
        <Card className="shadow-lg rounded-2xl lg:col-span-2">
          <CardHeader className="px-4 sm:px-6 pb-2 sm:pb-4">
            <CardTitle className="text-md sm:text-md">Analytics</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px] sm:h-[350px] lg:h-[320px] p-4 sm:p-6 pt-0 sm:pt-2">
            <Tabs defaultValue="vulns" className="h-full flex flex-col">
              <TabsList className="mb-3 sm:mb-4 flex justify-start sm:justify-center gap-3 sm:gap-4 lg:gap-6 w-full overflow-x-auto pb-1">
                <TabsTrigger value="vulns" className="whitespace-nowrap text-xs sm:text-sm px-2 sm:px-3">
                  Top Vuln
                </TabsTrigger>
                <TabsTrigger value="status" className="whitespace-nowrap text-xs sm:text-sm px-2 sm:px-3">
                  Reports Status
                </TabsTrigger>
                <TabsTrigger value="severity" className="whitespace-nowrap text-xs sm:text-sm px-2 sm:px-3">
                  Severity
                </TabsTrigger>
              </TabsList>

              {/* Top Vulns */}
              <TabsContent value="vulns" className="flex-1 mt-0">
                {topVulnerabilities.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground text-xs sm:text-sm">
                    Not enough data to display vulnerabilities
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      layout="horizontal" 
                      data={topVulnerabilities}
                      margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                    >
                      <XAxis 
                        dataKey="bugType" 
                      />
                      <YAxis  />
                      <Tooltip 
                       contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--foreground)",
                          padding: "6px 10px",
                          fontSize: "12px",
                          borderRadius: "6px",
                        }}
                        itemStyle={{ color: "var(--primary)", fontWeight: 500 }} 
                      />
                      <Bar dataKey="count" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </TabsContent>

              {/* Reports Status - Pie Chart */}
              <TabsContent value="status" className="flex-1 mt-0">
                {statusData.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground text-xs sm:text-sm">
                    Not enough data to display status
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="value"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        outerRadius="90%"
                        innerRadius="65%"
                      >
                        {statusData.map((entry, index) => (
                          <Cell
                            key={`cell-${index}`}
                            fill={`var(--chart-${index + 1})`}
                          />
                        ))}
                        <Label
                          content={({ viewBox }) => {
                            if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                              // const total = statusData.reduce((acc, item) => acc + item.value, 0);
                              // const resolved = statusData.find(item => item.status === "Resolved")?.value || 0;
                              // const percentage = total > 0 ? Math.round((resolved / total) * 100) : 0;
                              
                              return (
                                <text
                                  x={viewBox.cx}
                                  y={viewBox.cy}
                                  textAnchor="middle"
                                  dominantBaseline="middle"
                                >
                                  <tspan
                                    x={viewBox.cx}
                                    y={viewBox.cy}
                                    fill="var(--primary)"
                                    fontSize="28"
                                    fontWeight="600"
                                  >
                                    {}%
                                  </tspan>
                                  <tspan
                                    x={viewBox.cx}
                                    dy="1.4em"
                                    fontSize="14"
                                    fill="var(--foreground)"
                                  >
                                    Success Rate
                                  </tspan>
                                </text>
                              );
                            }
                            return null;
                          }}
                        />
                      </Pie>
                      <Tooltip
                         contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--foreground)",
                          borderRadius: "6px",
                          fontSize: "12px",
                        }}
                        itemStyle={{ color: "var(--primary)", fontWeight: 500 }} 
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </TabsContent>

              {/* Severity - Vertical Bar Chart */}
              <TabsContent value="severity" className="flex-1 mt-0">
                {severityData.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-muted-foreground text-xs sm:text-sm">
                    Not enough data to display severity distribution
                  </div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart 
                      layout="vertical" 
                      data={severityData}
                      margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                    >
                      <XAxis type="number"  />
                      <YAxis 
                        type="category" 
                        dataKey="severity" 
                        
                      />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--foreground)",
                          padding: "6px 10px",
                          fontSize: "12px",
                          borderRadius: "6px"
                        }}
                        itemStyle={{ color: "var(--primary)", fontWeight: 500 }}
                      />
                      <Bar
                        dataKey="count"
                        radius={[0, 6, 6, 0]}
                        fill="var(--primary)"
                      >
                        {severityData.map((entry, index) => (
                          <Cell key={`cell-${index}`} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Row 2 - Recent Programs */}
      <Card className="w-full">
        <CardHeader className="px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <CardTitle className="text-lg sm:text-xl">Recent Programs</CardTitle>
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search programs..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="pl-10 w-full sm:w-64 text-sm"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-3 sm:p-6">
          <div className="min-h-72">
            <div className="overflow-x-auto mx-0 sm:mx-0">
              {filteredPrograms.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      {renderHeader("Sr No", "id")}
                      {renderHeader("Program Name", "name")}
                      {renderHeader("Reports", "reportCount", true)}
                      {renderHeader("Reward Paid", "rewardPaid", true)}
                      {renderHeader("Status", "status")}
                      {renderHeader("Date", "date", true)}
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {paginatedPrograms.map((program, i) => (
                      <TableRow 
                        key={program.id} 
                        className="cursor-pointer hover:bg-muted/50"
                      >
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                          {(page - 1) * pageSize + i + 1}
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm min-w-[150px] sm:min-w-0">
                          <div className="truncate max-w-[200px] sm:max-w-none">
                            {program.name}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                          {program.reportCount}
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm text-green-600 font-medium whitespace-nowrap">
                          {typeof program.rewardPaid === "number" ? program.rewardPaid.toLocaleString() : "-"}
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                          {program.status || "—"}
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                          {program.date || "—"}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="h-72 flex items-center justify-center border py-8 text-muted-foreground text-xs sm:text-sm text-center px-4">
                  {searchTerm ? "No programs found matching your search" : "No programs yet"}
                </div>
              )}
            </div>

            {/* Pagination */}
            {filteredPrograms.length > 0 && (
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
        </CardContent>
      </Card>
    </div>
  );
}
