"use client";

import { useState } from "react";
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

type Report = {
  id: number;
  title: string;
  company: string;
  reward: number;
  reputationChange: number;
  date: string;
};

export default function HackerDashboard() {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  // Sample data
  const reportsOverTime = [
    { month: "Jan", reports: 8 },
    { month: "Feb", reports: 12 },
    { month: "Mar", reports: 9 },
    { month: "Apr", reports: 15 },
    { month: "May", reports: 10 },
    { month: "Jun", reports: 18 },
    { month: "Jul", reports: 20 },
    { month: "Aug", reports: 7 },
  ];

  const topVulnerabilities = [
    { type: "RCE", count: 18 },
    { type: "SQLi", count: 14 },
    { type: "IDOR", count: 10 },
    { type: "CSRF", count: 8 },
    { type: "XSS", count: 12 },
    { type: "Open Redirect", count: 6 },
  ];


  const vulnerabilitySeverity = [
    { severity: "Critical", count: 7 },
    { severity: "High", count: 12 },
    { severity: "Medium", count: 15 },
    { severity: "Low", count: 6 },
  ];

  const reportStatus = {
    Accepted: 25,
    Rejected: 10,
  };




  const recentReports: Report[] = [
    { id: 1, title: "SQL Injection in Login", company: "Acme Corp", reward: 500, reputationChange: 100, date: "2025-08-25" },
    { id: 2, title: "XSS in Profile Page", company: "Beta Ltd", reward: 300, reputationChange: 50, date: "2025-08-29" },
    { id: 3, title: "RCE in API", company: "Gamma Inc", reward: 1000, reputationChange: -100, date: "2025-08-15" },
    { id: 4, title: "IDOR in Dashboard", company: "Delta Ltd", reward: 250, reputationChange: -50, date: "2025-08-26" },
    { id: 5, title: "CSRF in Payments", company: "Epsilon Corp", reward: 750, reputationChange: 75, date: "2025-08-05" },
    { id: 6, title: "SSRF in Upload", company: "Eta Ltd", reward: 900, reputationChange: 120, date: "2025-08-30" },
  ];

  // Filter reports based on search term
  const filteredReports = recentReports.filter(report =>
    report.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    report.company.toLowerCase().includes(searchTerm.toLowerCase())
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

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">Dashboard</h1>
      </div>

      {/* Row 1 */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="border shadow-lg rounded-2xl p-6 flex flex-col justify-center items-center space-y-6 md:col-span-1">
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Global Rank</p>
            <p className="text-4xl font-extrabold text-primary">#5</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Reputation</p>
            <p className="text-4xl font-bold text-primary">345</p>
          </div>
          <div className="text-center">
            <p className="text-sm text-muted-foreground">Reward Points</p>
            <p className="text-4xl font-bold text-primary">1321</p>
          </div>
        </Card>

        <Card className="shadow-lg rounded-2xl md:col-span-2">
          <CardHeader>
            <CardTitle>Analytics</CardTitle>
          </CardHeader>
          <CardContent className="h-[320px]">
            <Tabs defaultValue="reports" className="h-full flex flex-col">
              <TabsList className="mb-4 flex justify-center gap-6 w-full">
                <TabsTrigger value="reports" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none pb-2 text-sm font-medium">Reports</TabsTrigger>
                <TabsTrigger value="status" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none pb-2 text-sm font-medium">Status</TabsTrigger>
                <TabsTrigger value="vulns" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none pb-2 text-sm font-medium">Top Vulns</TabsTrigger>
                <TabsTrigger value="severity" className="data-[state=active]:border-b-2 data-[state=active]:border-primary data-[state=active]:text-primary rounded-none pb-2 text-sm font-medium">Severity</TabsTrigger>
              </TabsList>

              {/* Reports Over Time */}
              <TabsContent value="reports" className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={reportsOverTime}
                    margin={{ top: 10, right: 30, left: 0, bottom: 0 }}
                  >
                    <defs>
                      <linearGradient id="colorReports" x1="0" y1="0" x2="0" y2="1">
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
                        padding: "0px 5px",
                        fontSize: "13px",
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
              </TabsContent>


              {/* Report Status */}
              <TabsContent value="status" className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={Object.entries(reportStatus).map(([status, count]) => ({ status, count }))} dataKey="count" nameKey="status" outerRadius={110} innerRadius={80}>
                      <Cell fill="var(--chart-1)" />
                      <Cell fill="var(--chart-2)" />
                      <Label content={({ viewBox }) => {
                        if (viewBox && "cx" in viewBox && "cy" in viewBox) {
                          const successRate = Math.round((reportStatus.Accepted / (reportStatus.Accepted + reportStatus.Rejected)) * 100) || 0;
                          return (
                            <text x={viewBox.cx} y={viewBox.cy} textAnchor="middle" dominantBaseline="middle" fill="var(--primary)" fontSize="38" fontWeight="600">
                              {successRate}%
                              <tspan x={viewBox.cx} dy="1.8em" fontSize="20" fill="var(--foreground)">Success Rate</tspan>
                            </text>
                          );
                        }
                        return null;
                      }} />
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--foreground)", padding: "0px 5px", fontSize: "13px" }} itemStyle={{ color: "var(--primary)", fontWeight: 500 }} />
                  </PieChart>
                </ResponsiveContainer>
              </TabsContent>

              {/* Top Vulns */}
              <TabsContent value="vulns" className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart layout="horizontal" data={topVulnerabilities}>
                    <XAxis dataKey="type" />
                    <YAxis />
                    <Tooltip contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--foreground)", padding: "0px 5px", fontSize: "13px" }} itemStyle={{ color: "var(--primary)", fontWeight: 500 }} />
                    <Bar dataKey="count" fill="var(--primary)" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </TabsContent>

              {/* Severity */}
              <TabsContent value="severity" className="flex-1">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart layout="vertical" data={vulnerabilitySeverity}>
                    <XAxis type="number" />
                    <YAxis dataKey="severity" type="category" />
                    <Tooltip contentStyle={{ backgroundColor: "var(--card)", border: "1px solid var(--foreground)", padding: "0px 5px", fontSize: "13px" }} itemStyle={{ color: "var(--primary)", fontWeight: 500 }} />
                    <Bar dataKey="count" fill="var(--primary)" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Row 2 - Recent Reports */}
      <Card className="w-full">
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <CardTitle className="text-xl mb-2">Last 7 Days Reports</CardTitle>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
                className="pl-10 w-64"
              />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="min-h-72">
            <div className="overflow-x-auto ">
              {filteredReports.length > 0 ? (
                <Table>
                  <TableHeader>
                    <TableRow>
                      {renderHeader("Sr No", "id")}
                      {renderHeader("Title", "title")}
                      {renderHeader("Company", "company")}
                      {renderHeader("Reward", "reward", true)}
                      {renderHeader("Reputation Change", "reputationChange", true)}
                      {renderHeader("Date", "date", true)}
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {paginatedReports.map((report, i) => (
                      <TableRow key={report.id} onClick={() => {
                        // Navigate to report detail page
                        router.push(`/hacker/report/${report.id}`)
                      }} className="hover:bg-accent cursor-pointer">

                        <TableCell>{(page - 1) * pageSize + i + 1}</TableCell>
                        <TableCell>
                          {report.title}
                        </TableCell>
                        <TableCell>{report.company}</TableCell>
                        <TableCell>
                          <span
                            className={`text-sm font-medium flex items-center gap-1 ${report.reward > 0 ? "text-green-600" : report.reward < 0 ? "text-red-600" : "text-muted-foreground"
                              }`}
                          >
                            {report.reward > 0 ? `+${report.reward}` : report.reward < 0 ? `${report.reward}` : "0"}
                          </span>
                        </TableCell>
                        <TableCell className="flex items-center gap-1">
                          <span
                            className={`text-sm font-medium flex items-center gap-1 ${report.reputationChange > 0 ? "text-green-600" : report.reputationChange < 0 ? "text-red-600" : "text-muted-foreground"
                              }`}
                          >
                            {report.reputationChange > 0 ? `+${report.reputationChange}` : report.reputationChange < 0 ? `${report.reputationChange}` : "0"}
                          </span>
                        </TableCell>
                        <TableCell>{report.date}</TableCell>
                      </TableRow>


                    ))}
                  </TableBody>



                </Table>
              ) : (
                <div className="h-72 flex items-center justify-center border py-8 text-muted-foreground">
                  {searchTerm ? "No reports found matching your search" : "No reports in the last 7 days"}
                </div>
              )}
            </div>

            {/* Pagination */}
            {filteredReports.length > 0 && (
              <div className="flex items-center justify-center gap-4 pt-4">
                <Button variant="ghost" size="icon" disabled={page === 1} onClick={() => setPage((p) => p - 1)} className="h-8 w-8">
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm">
                  Page {page} of {totalPages}
                </span>
                <Button variant="ghost" size="icon" disabled={page === totalPages} onClick={() => setPage((p) => p + 1)} className="h-8 w-8">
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
