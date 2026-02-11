"use client";

/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */

import { useState, useEffect } from "react";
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
import { useRouter } from "next/navigation";

type Program = {
  programId: number;
  programName: string;
  reports: number;
  rewardPoints: number;
  status: string;
  createdAt: string;
};
type CompanyData = {
  companyName: string;
  userProfile: {
    username: string;
    email: string;
  };
  stats: {
    reportsReceived: number;
    programsCount: number;
    avgResponseTime: number;
    rewardsPaid: number;
  };
  dashboarddata?: any;
}
export default function CompanyDashboard() {

  const [companyData, setCompanyData] = useState<CompanyData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [companyReports, setCompanyReports] = useState<any[]>([]);
  const [topVulnerabilities, setTopVulnerabilities] = useState<any[]>([]);
  const [statusData, setStatusData] = useState<any[]>([]);
  const [severityData, setSeverityData] = useState<any[]>([]);
  const [dashboardPrograms, setDashboardPrograms] = useState<any[]>([]);

  const [rewardsOverTime, setRewardsOverTime] = useState<any[]>([]);


  useEffect(() => {
    const fetchCompanyData = async () => {
      try {
        setLoading(true);
        const res = await fetch("/api/company/viewCompany");
        if (!res.ok) throw new Error("Failed to fetch company data");

        const data = await res.json();
        setCompanyData(data);
      } catch (err: any) {
        setError(err.message);
        console.log("Error fetching company data:", err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchCompanyData();
  }, []);

  // ---- 1. Process Bug Types (Bar Chart) ----
  const processBugTypes = (data: any[]) => {
    const bugTypeCount: Record<string, number> = {};
    data.forEach((report) => {
      const type = report.bugType || "Unknown";
      bugTypeCount[type] = (bugTypeCount[type] || 0) + 1;
    });
    return Object.entries(bugTypeCount).map(([type, count]) => ({ type, count }));
  };
  // ---- Process Rewards Over Time ----
  const processRewardsOverTime = (data: any[]) => {
    const monthlyRewards: Record<number, number> = {}; // key = month index

    data.forEach((report) => {
      if (!report.rewardPoints || !report.createdAt) return;

      const date = report.createdAt._seconds
        ? new Date(report.createdAt._seconds * 1000)
        : new Date(report.createdAt);

      const monthIndex = date.getMonth(); // 0 = Jan, 1 = Feb, ...
      monthlyRewards[monthIndex] = (monthlyRewards[monthIndex] || 0) + Number(report.rewardPoints);
    });

    return Object.entries(monthlyRewards)
      .sort(([a], [b]) => Number(a) - Number(b)) // sort by month index
      .map(([monthIndex, rewards]) => ({
        month: new Date(0, Number(monthIndex)).toLocaleString("default", { month: "short" }),
        rewards,
      }));
  };


  useEffect(() => {
    if (companyReports.length > 0) {
      setRewardsOverTime(processRewardsOverTime(companyReports));
    }
  }, [companyReports]);

  // ---- 3. Process Status (Pie Chart) ----
  const processStatusData = (data: any[]) => {
    const statusCount: Record<string, number> = {};
    data.forEach((report) => {
      const status = report.status || "Unknown";
      statusCount[status] = (statusCount[status] || 0) + 1;
    });
    return Object.entries(statusCount).map(([name, value]) => ({ name, value }));
  };
  console.log("asd", processStatusData(companyReports));
  // ---- 4. Process Severity ----
  const processSeverityData = (data: any[]) => {
    const severityCount: Record<string, number> = {};
    data.forEach((report) => {
      const severity = report.severity.toLowerCase() || "Unknown";
      severityCount[severity] = (severityCount[severity] || 0) + 1;
    });
    return Object.entries(severityCount).map(([severity, count]) => ({ severity, count }));
  };

  // ---- 5. Process Dashboard Program Summary ----
  const processProgramStats = (reportsData: any[], recentPrograms: any[]) => {
    const programStats: Record<
      string,
      {
        programId: string;
        programName: string;
        reports: number;
        rewardPoints: number;
        status: string;
        createdAt: string;
      }
    > = {};

    // Step 1: Initialize all programs (even without reports)
    recentPrograms.forEach((prog) => {
      const { id, programName, status, createdAt } = prog;
      programStats[programName] = {
        programId: id || prog.programId,
        programName,
        reports: 0,
        rewardPoints: 0,
        status,
        createdAt: typeof createdAt === "string"
          ? createdAt
          : new Date(createdAt._seconds * 1000).toISOString().split("T")[0],
      };
    });

    // Step 2: Add report data where applicable
    reportsData.forEach((report) => {
      const { programId, programName, rewardPoints = 0 } = report;

      if (!programStats[programName]) {
        // In case some report is for an older program not in recentPrograms
        programStats[programName] = {
          programId,
          programName,
          reports: 0,
          rewardPoints: 0,
          status: report.status || "Unknown",
          createdAt: new Date(report.createdAt._seconds * 1000).toISOString().split("T")[0],
        };
      }

      programStats[programName].reports += 1;
      programStats[programName].rewardPoints += Number(rewardPoints || 0);
    });

    return Object.values(programStats);
  };

  useEffect(() => {
    const reports = companyReports || [];
    const programs = companyData?.dashboarddata?.recentPrograms || [];

    if (reports.length > 0 || programs.length > 0) {
      const result = processProgramStats(
        companyReports,
        companyData?.dashboarddata.recentPrograms || []
      );

      setDashboardPrograms(result);
      console.log("Dashboard Programs:", result);
      console.log("Company Data Recent Programs:", companyData?.dashboarddata.recentPrograms);
    }
  }, [companyReports, companyData]);


  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch('/api/report/viewReport/viewCompanyReports');
        const data = await res.json();
        setCompanyReports(data);
        console.log(data);
        console.log("Company Reports:", data);
        setTopVulnerabilities(processBugTypes(data));
        setStatusData(processStatusData(data));
        setSeverityData(processSeverityData(data));
      } catch (err) {
        console.error("Error fetching reports:", err);
      }
    };

    fetchReports();
  }, []);

  const resolvedStatuses = ["Accepted", "Resolved"];

  const resolvedReports = companyReports.filter(report => resolvedStatuses.includes(report.status));
  const resolvedReportCounts = resolvedReports.reduce((acc, report) => {
    const status = report.status || "Unknown";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const acceptedCount = resolvedReportCounts["Accepted"] || 0;
  const resolvedCount = resolvedReportCounts["Resolved"] || 0;
  const totalResolved = acceptedCount + resolvedCount;
  const successRate = totalResolved ? Math.round((resolvedReportCounts["Resolved"] / companyReports.length) * 100) : 0;



  console.log(1)
  const router = useRouter();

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

  const sortedPrograms = [...dashboardPrograms].sort((a, b) => {

    if (!sortConfig) return 0;

    const { key, direction } = sortConfig;
    const order = direction === "asc" ? 1 : -1;
    const valA = String(a[key]).toLowerCase();
    const valB = String(b[key]).toLowerCase();

    if (valA < valB) return -1 * order;
    if (valA > valB) return 1 * order;
    return 0;
  });
  // Filter programs based on search term
  const filteredPrograms = sortedPrograms.filter((prog) =>
    prog.programName?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredPrograms.length / pageSize);
  const paginatedPrograms = filteredPrograms.slice((page - 1) * pageSize, page * pageSize);
  console.log(paginatedPrograms)

  function EmptyChartState({ message }: { message: string }) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
        {message}
      </div>
    );
  }

  const Loader = () => (
    <div className="flex flex-col items-center justify-center py-20">
      <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
      <p className="mt-4 text-muted-foreground text-lg">Loading Details...</p>
    </div>
  )

  // if (loading) return <Loader />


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
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Active Programs</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary">
              {companyData?.dashboarddata?.recentPrograms
                ?.filter((p: any) => p?.status?.toLowerCase() === "active")?.length || 0}
            </p>
          </div>

          <div className="text-center flex-1 sm:flex-1 lg:flex-none w-full sm:w-auto">
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Reports Received</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary">
              {companyData?.stats?.reportsReceived || 0}
            </p>
          </div>

          <div className="text-center flex-1 sm:flex-1 lg:flex-none w-full sm:w-auto">
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Total Rewards Paid</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary">
              {companyData?.stats?.rewardsPaid || 0}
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
                <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm px-2 sm:px-3" value="vulns">
                  Top Vulns
                </TabsTrigger>
                <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm px-2 sm:px-3" value="rewards">
                  Rewards
                </TabsTrigger>
                <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm px-2 sm:px-3" value="status">
                  Reports Status
                </TabsTrigger>
                <TabsTrigger className="whitespace-nowrap text-xs sm:text-sm px-2 sm:px-3" value="severity">
                  Severity
                </TabsTrigger>
              </TabsList>

              {/* Top Vulns */}
              <TabsContent value="vulns" className="flex-1 mt-0">
                {topVulnerabilities.length === 0 ? (
                  <EmptyChartState message="Not enough data to display vulnerabilities" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="horizontal"
                      data={topVulnerabilities}
                      margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                    >
                      <XAxis dataKey="type" />
                      <YAxis />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--foreground)",
                          padding: "6px 10px",
                          fontSize: "12px",
                          borderRadius: "6px",
                        }}
                      />
                      <Bar dataKey="count" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </TabsContent>

              {/* Rewards */}
              <TabsContent value="rewards" className="flex-1 mt-0">
                {rewardsOverTime.length === 0 ? (
                  <EmptyChartState message="Not enough data to display rewards" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={rewardsOverTime}
                      margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                    >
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
                          padding: "6px 10px",
                          fontSize: "12px",
                          borderRadius: "6px",
                        }}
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
                )}
              </TabsContent>

              {/* Status */}
              <TabsContent value="status" className="flex-1 mt-0">
                {statusData.length === 0 ? (
                  <EmptyChartState message="Not enough data to display status" />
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
                        {statusData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={`var(--chart-${(index % 2) + 1})`} />
                        ))}
                        <Label
                          content={({ viewBox }) => {
                            if (viewBox && "cx" in viewBox && "cy" in viewBox) {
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
                                    {successRate}%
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

              {/* Severity */}
              <TabsContent value="severity" className="flex-1 mt-0">
                {severityData.length === 0 ? (
                  <EmptyChartState message="Not enough data to display severity distribution" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={severityData}
                      margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                    >
                      <XAxis type="number" />
                      <YAxis dataKey="severity" type="category" />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--foreground)",
                          padding: "6px 10px",
                          fontSize: "12px",
                          borderRadius: "6px",
                        }}
                      />
                      <Bar dataKey="count" fill="var(--primary)" radius={[0, 6, 6, 0]} />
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
              {paginatedPrograms.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      {renderHeader("Sr No", "programId")}
                      {renderHeader("Program Name", "programName", true)}
                      {renderHeader("Reports", "reports", true)}
                      {renderHeader("Reward Points", "rewardPoints", true)}
                      {renderHeader("Status", "status")}
                      {renderHeader("Created At", "createdAt", true)}
                    </TableRow>
                  </TableHeader>

                  <TableBody>
                    {paginatedPrograms.map((program, i) => (
                      <TableRow
                        key={program.programId}
                        onClick={() => router.push(`/company/programs/${program.programId}`)}
                        className="hover:bg-accent cursor-pointer"
                      >
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                          {(page - 1) * pageSize + i + 1}
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm min-w-[150px] sm:min-w-0">
                          {program.programName}
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                          {program.reports}
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm text-green-600 font-medium whitespace-nowrap">
                          {program.rewardPoints}
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                          {program.status?.toLowerCase()}
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                          {program.createdAt}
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
