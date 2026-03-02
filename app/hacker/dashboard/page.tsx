"use client";

import { useEffect, useState } from "react";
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
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Label,
  Area,
  AreaChart
} from "recharts";
import { ArrowUpDown, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";
import { format } from 'date-fns';
import { useSession } from "next-auth/react"
import { useParams } from "next/navigation"

type Report = {
  id: number;
  title: string;
  companyName: string;
  rewardPoints: number;
  reputationChange: number;
  date: string;
  severity: string;
  bugType: string;
  status: string;
  createdAt: {
    _seconds: number;
    _nanoseconds: number;
  };
  updatedAt: {
    _seconds: number;
    _nanoseconds: number;
  };
};
type HackerProfile = {
  userId: string;
  username: string;
  rank: number;
  reputationPoints: number;
  rewardPoints: number;
  // add any other fields your profile API returns
};
export default function HackerDashboard() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [profile, setProfile] = useState<HackerProfile | null>(null);
  const [hackerReports, setHackerReports] = useState<Report[]>([]);
  const [recentReports, setRecentReports] = useState<Report[]>([]);

  const { data: session, status } = useSession()

  const id = session?.user?.id as string

  console.log("Viewing profile:", session?.user?.id)
  const isOwner = session?.user?.id === id

  useEffect(() => {
    if (status === "loading") return;

    // Not logged in
    if (!session) {
      router.replace("/auth/login");
      return;
    }

    // Logged in but trying to access someone else's dashboard
    if (session.user.id !== id) {
      router.replace("/auth/login");
      return;
    }

  }, [session, status, id, router]);
  
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await fetch(`/api/hacker/viewHacker/${id}`);
        if (!res.ok) throw new Error("Failed to fetch profile");
        const data = await res.json();
        setProfile(data);
        console.log(data);
      } catch (err) {
        console.error("Error fetching hacker profile:", err);
      }
    };

    fetchProfile();
  }, []);

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch(`/api/report/viewReport/viewHackerReports/${id}`);
        const data = await res.json();
        setHackerReports(data);
        console.log(data);

        const now = Date.now();
        const sevenDaysAgo = now - 7 * 24 * 60 * 60 * 1000;

        const allReports = [...data].sort(
          (a: { updatedAt?: { _seconds: number } }, b: { updatedAt?: { _seconds: number } }) =>
            (b.updatedAt?._seconds ?? 0) - (a.updatedAt?._seconds ?? 0)
        );
        console.log(allReports);
        setRecentReports(allReports);

      } catch (err) {
        console.error("Error fetching reports:", err);
      }
    };

    fetchReports();
  }, []);




  // Sample data
  const reportsOverTime = hackerReports.reduce((acc, report) => {
    const timestamp = report.createdAt;
    const seconds = timestamp._seconds;
    if (!seconds) return acc;

    const date = new Date(seconds * 1000);

    // Use year and month to avoid collisions across years
    const monthKey = format(date, "MMM yyyy"); // e.g., "Sep 2025"

    const existing = acc.find(item => item.month === monthKey);
    if (existing) {
      existing.reports += 1;
    } else {
      acc.push({ month: monthKey, reports: 1 });
    }

    return acc;
  }, [] as { month: string; reports: number }[]);

  // Sort by month date ascending
  reportsOverTime.sort((a, b) => {
    const dateA = new Date(a.month);
    const dateB = new Date(b.month);
    return dateA.getTime() - dateB.getTime();
  });


  // Calculate top vulnerabilities
  const topVulnerabilitiesMap = hackerReports.reduce((acc, report) => {
    const vulnKey = report.bugType || report.bugType || "Unknown";
    acc[vulnKey] = (acc[vulnKey] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  // Convert to array & sort descending by count
  const topVulnerabilities = Object.entries(topVulnerabilitiesMap)
    .map(([title, count]) => ({ title, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5); // top 5


  // Calculate severity distribution
  const vulnerabilitySeverity = hackerReports.reduce((acc, report) => {
    const severity = report.severity.toLowerCase() ?? "Unknown";
    acc[severity] = (acc[severity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const vulnerabilitySeverityArray = Object.entries(vulnerabilitySeverity).map(([severity, count]) => ({
    severity,
    count,
  }));

  const resolvedStatuses = ["Accepted", "Resolved"];

  // 1. Define resolved statuses for success rate calculation

  // 2. Calculate counts of all statuses for pie chart
  const reportStatusCounts = hackerReports.reduce((acc, report) => {
    const status = report.status || "Unknown";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const reportStatusData = Object.entries(reportStatusCounts).map(([status, count]) => ({
    status,
    count,
  }));

  // 3. Calculate success rate based on resolved statuses only
  const resolvedReports = hackerReports.filter(report => resolvedStatuses.includes(report.status));
  const resolvedReportCounts = resolvedReports.reduce((acc, report) => {
    const status = report.status || "Unknown";
    acc[status] = (acc[status] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const acceptedCount = resolvedReportCounts["Accepted"] || 0;
  const resolvedCount = resolvedReportCounts["Resolved"] || 0;
  const totalResolved = acceptedCount + resolvedCount;
  const successRate = totalResolved ? Math.round((resolvedReportCounts["Resolved"] / hackerReports.length) * 100) : 0;


  // Filter reports based on search term
  const filteredReports = recentReports.filter(report =>
    report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.companyName.toLowerCase().includes(searchTerm.toLowerCase())
  );



  const [sortConfig, setSortConfig] = useState<{ key: keyof Report; direction: "asc" | "desc" } | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 10;

  const requestSort = (key: keyof Report) => {
    let direction: "asc" | "desc" = "asc";
    if (sortConfig && sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }
    setSortConfig({ key, direction });
  };

  const renderHeader = (label: string, key: keyof Report, sortable = false) => (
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

  // Sort and paginate
  const sortedReports = [...filteredReports].sort((a, b) => {
    if (!sortConfig) return 0;
    const { key, direction } = sortConfig;
    const order = direction === "asc" ? 1 : -1;
    if (a[key] < b[key]) return -1 * order;
    if (a[key] > b[key]) return 1 * order;
    return 0;
  });

  const totalPages = Math.ceil(filteredReports.length / pageSize);
  const paginatedReports = sortedReports.slice((page - 1) * pageSize, page * pageSize);
  function EmptyChartState({ message }: { message: string }) {
    return (
      <div className="h-full flex items-center justify-center text-muted-foreground text-sm">
        {message}
      </div>
    );
  }


  return (
    <div className="p-3 sm:p-4 lg:p-6 max-w-7xl mx-auto space-y-4 sm:space-y-6 lg:space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
        <h1 className="text-2xl sm:text-3xl text-primary font-bold">Dashboard</h1>
      </div>

      {/* Row 1 */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-3">
        <Card className="border shadow-lg rounded-2xl p-4 sm:p-6 flex flex-col sm:flex-row lg:flex-col justify-center items-center gap-4 sm:gap-6 lg:gap-6 lg:col-span-1">
          <div className="text-center flex-1 sm:flex-1 lg:flex-none w-full sm:w-auto">
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Global Rank</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-primary">
              {profile?.rank === 0 || profile?.rank == null ? " - " : profile.rank}
            </p>
          </div>
          <div className="text-center flex-1 sm:flex-1 lg:flex-none w-full sm:w-auto">
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Reputation</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary">{profile?.reputationPoints}</p>
          </div>
          <div className="text-center flex-1 sm:flex-1 lg:flex-none w-full sm:w-auto">
            <p className="text-xs sm:text-sm text-muted-foreground mb-1">Reward Points</p>
            <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-primary">{profile?.rewardPoints}</p>
          </div>
        </Card>

        <Card className="shadow-lg rounded-2xl lg:col-span-2">
          <CardHeader className="px-4 sm:px-6 pb-2 sm:pb-4">
            <CardTitle className="text-md sm:text-md">Analytics</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px] sm:h-[350px] lg:h-[320px] p-4 sm:p-6 pt-0 sm:pt-2">
            <Tabs defaultValue="reports" className="h-full flex flex-col">
              <TabsList className="mb-3 sm:mb-4 flex justify-start sm:justify-center gap-3 sm:gap-4 lg:gap-6 w-full overflow-x-auto pb-1">
                <TabsTrigger value="reports" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none pb-2 text-xs sm:text-sm font-medium whitespace-nowrap px-2 sm:px-3">
                  Reports
                </TabsTrigger>
                <TabsTrigger value="status" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none pb-2 text-xs sm:text-sm font-medium whitespace-nowrap px-2 sm:px-3">
                  Status
                </TabsTrigger>
                <TabsTrigger value="vulns" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none pb-2 text-xs sm:text-sm font-medium whitespace-nowrap px-2 sm:px-3">
                  Top Vulns
                </TabsTrigger>
                <TabsTrigger value="severity" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none pb-2 text-xs sm:text-sm font-medium whitespace-nowrap px-2 sm:px-3">
                  Severity
                </TabsTrigger>
              </TabsList>

              {/* Reports Over Time */}
              <TabsContent value="reports" className="flex-1 mt-0">
                {reportsOverTime.length === 0 ? (
                  <EmptyChartState message="Not enough data to display reports over time" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart
                      data={reportsOverTime}
                      margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                    >
                      <defs>
                        <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10B981" stopOpacity={1} />
                          <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <XAxis
                        dataKey="month"
                      />
                      <YAxis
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
                      <Area
                        type="monotone"
                        dataKey="reports"
                        stroke="#10B981"
                        fill="url(#colorReports)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </TabsContent>

              {/* Report Status */}
              <TabsContent value="status" className="flex-1 mt-0">
                {reportStatusData.length === 0 ? (
                  <EmptyChartState message="Not enough data to display report status" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={reportStatusData}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        outerRadius="90%"
                        innerRadius="65%"
                      >
                        {reportStatusData.map((_, index) => (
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
                          fontSize: "12px"
                        }}
                        itemStyle={{ color: "var(--primary)", fontWeight: 500 }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </TabsContent>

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
                      <XAxis
                        dataKey="title"
                      />
                      <YAxis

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
                      <Bar dataKey="count" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </TabsContent>

              {/* Severity */}
              <TabsContent value="severity" className="flex-1 mt-0">
                {vulnerabilitySeverityArray.length === 0 ? (
                  <EmptyChartState message="Not enough data to display severity distribution" />
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      layout="vertical"
                      data={vulnerabilitySeverityArray}
                      margin={{ top: 5, right: 5, left: -20, bottom: 0 }}
                    >
                      <XAxis
                        type="number"
                      />
                      <YAxis
                        dataKey="severity"
                        type="category"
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
                      <Bar dataKey="count" fill="var(--primary)" radius={[0, 6, 6, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Row 2 - Recent Reports */}
      <Card className="w-full">
        <CardHeader className="px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
            <CardTitle className="text-lg sm:text-xl">Report Overview</CardTitle>
            <div className="relative w-full sm:w-auto">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search reports..."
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
              {filteredReports.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      {renderHeader("Sr No", "id")}
                      {renderHeader("Title", "title")}
                      {renderHeader("Company", "companyName")}
                      {renderHeader("Reward", "rewardPoints", true)}
                      {renderHeader("Reputation Change", "reputationChange", true)}
                      {renderHeader("Date", "date", true)}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedReports.map((report, i) => (
                      <TableRow
                        key={report.id}
                        onClick={() => {
                          router.push(`/hacker/report/${report.id}`)
                        }}
                        className="hover:bg-accent cursor-pointer"
                      >
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                          {(page - 1) * pageSize + i + 1}
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm min-w-[150px] sm:min-w-0">
                          <div className="truncate max-w-[200px] sm:max-w-none">
                            {report.title}
                          </div>
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                          {report.companyName}
                        </TableCell>
                        <TableCell>
                          <span
                            className={`text-xs sm:text-sm font-medium flex items-center gap-1 whitespace-nowrap ${report.rewardPoints > 0
                                ? "text-green-600"
                                : report.rewardPoints < 0
                                  ? "text-red-600"
                                  : "text-muted-foreground"
                              }`}
                          >
                            {report.rewardPoints > 0
                              ? `+${report.rewardPoints}`
                              : report.rewardPoints < 0
                                ? `${report.rewardPoints}`
                                : "0"}
                          </span>
                        </TableCell>
                        <TableCell className="flex items-center gap-1">
                          <span
                            className={`text-xs sm:text-sm font-medium flex items-center gap-1 whitespace-nowrap ${report.reputationChange > 0
                                ? "text-green-600"
                                : report.reputationChange < 0
                                  ? "text-red-600"
                                  : "text-muted-foreground"
                              }`}
                          >
                            {report.reputationChange > 0
                              ? `+${report.reputationChange}`
                              : report.reputationChange < 0
                                ? `${report.reputationChange}`
                                : "0"}
                          </span>
                        </TableCell>
                        <TableCell className="text-xs sm:text-sm whitespace-nowrap">
                          {report.updatedAt
                            ? new Date(report.updatedAt._seconds * 1000)?.toLocaleDateString()
                            : 'N/A'}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              ) : (
                <div className="h-72 flex items-center justify-center border py-8 text-muted-foreground text-xs sm:text-sm text-center px-4">
                  {searchTerm ? "No reports found matching your search" : "No reports in the last 7 days"}
                </div>
              )}
            </div>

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
        </CardContent>
      </Card>
    </div>
  );
}
