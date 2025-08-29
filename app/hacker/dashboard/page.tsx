"use client";

import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Award, Star, TrendingUp, User } from "lucide-react";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

type ReportData = {
  month: string;
  reports: number;
};

type VulnerabilityData = {
  type: string;
  count: number;
};

type SeverityData = {
  severity: string;
  count: number;
};

type StatusData = {
  [key: string]: number;
};

type LeaderboardData = {
  rank: number;
  name: string;
  points: number;
  reputation: number;
};

export default function HackerDashboard() {
  const reportsOverTime: ReportData[] = [
    { month: "Jan", reports: 4 },
    { month: "Feb", reports: 6 },
    { month: "Mar", reports: 3 },
    { month: "Apr", reports: 7 },
    { month: "May", reports: 5 },
    { month: "Jun", reports: 8 },
    { month: "Jul", reports: 6 },
    { month: "Aug", reports: 3 },
    { month: "Sep", reports: 2 },
    { month: "Oct", reports: 6 },
    { month: "Nov", reports: 8 },
    { month: "Dec", reports: 3 },
  ];

  const topVulnerabilities: VulnerabilityData[] = [
    { type: "RCE", count: 12 },
    { type: "SQLi", count: 9 },
    { type: "IDOR", count: 6 },
    { type: "CSRF", count: 5 },
  ];

  const vulnerabilitySeverity: SeverityData[] = [
    { severity: "Critical", count: 7 },
    { severity: "High", count: 12 },
    { severity: "Medium", count: 15 },
    { severity: "Low", count: 6 },
  ];

  const reportStatus: StatusData = {
    Accepted: 25,
    Rejected: 10,
  };

  const leaderboard: LeaderboardData[] = [
    { rank: 1, name: "Alice", points: 1450, reputation: 420 },
    { rank: 2, name: "Bob", points: 1321, reputation: 390 },
    { rank: 3, name: "Charlie", points: 1205, reputation: 365 },
    { rank: 4, name: "You", points: 900, reputation: 295 },
    { rank: 5, name: "Tirth", points: 790, reputation: 245 },
    { rank: 6, name: "Bharvy", points: 750, reputation: 215 },
  ];

  return (
    <div className="px-6 max-w-7xl mx-auto space-y-6">
      {/* Header + Overview */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Overview Card */}
        <Card className="border border-border/50 shadow-lg hover:shadow-2xl transition-shadow duration-300 rounded-2xl h-full p-6 flex flex-col justify-center items-center space-y-6">
          {/* Rank */}
          <div className="flex flex-col justify-center items-center space-y-2">
            <p className="text-sm uppercase text-muted-foreground font-medium">Global Rank</p>
            <p className="text-5xl font-extrabold text-primary tracking-tight drop-shadow-sm">
              #5
            </p>
          </div>

          {/* Reputation */}
          <div className="flex flex-col justify-center items-center space-y-1">
            <p className="text-sm uppercase font-medium tracking-wide text-muted-foreground">Reputation</p>
            <p className="text-5xl font-bold text-primary">345</p>
          </div>

          {/* Rewards */}
          <div className="flex flex-col justify-center items-center space-y-1">
            <p className="text-sm uppercase font-medium tracking-wide text-muted-foreground">Reward Points</p>
            <p className="text-5xl font-bold text-primary">1321</p>
          </div>
        </Card>

        {/* Reports Over Time */}
        <Card className="shadow-lg rounded-2xl">
          <CardHeader>
            <CardTitle>Reports Over Time</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={reportsOverTime}>
                <CartesianGrid strokeDasharray="3 3" stroke="#303849a1" />
                <XAxis dataKey="month" stroke="var(--foreground)" />
                <YAxis stroke="var(--foreground)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--foreground)",
                    padding: "0px 5px",
                    fontSize: "13px",
                  }}
                  itemStyle={{
                    color: "var(--primary)",
                    fontWeight: 500,
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="reports"
                  stroke="#10B981"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Report Status */}
        <Card className="shadow-lg rounded-2xl relative">
          <CardHeader>
            <CardTitle>Report Status</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px] relative">
            {(() => {
              const chartData = Object.entries(reportStatus).map(([status, count]) => ({
                status,
                count,
              }));
              const total = chartData.reduce((sum, entry) => sum + entry.count, 0);
              const successRate = Math.round((reportStatus["Accepted"] / total) * 100);

              return (
                <>
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={chartData}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        stroke="none"
                        innerRadius={70}
                        label
                      >
                        {chartData.map((entry, index) => (
                          <Cell key={index} fill={`var(--chart-${index + 1})`} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "var(--card)",
                          border: "1px solid var(--foreground)",
                          padding: "0px 5px",
                          fontSize: "13px",
                        }}
                        itemStyle={{
                          color: "var(--primary)",
                          fontWeight: 500,
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>

                  {/* Center Text */}
                  <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                    <div className="text-center">
                      <p className="text-4xl font-bold text-primary">{successRate}%</p>
                      <p className="text-sm text-muted-foreground">Success Rate</p>
                    </div>
                  </div>
                </>
              );
            })()}
          </CardContent>
        </Card>
      </div>

      {/* Analytics Row */}
      <div className="grid gap-6 md:grid-cols-3">
        {/* Top Vulnerabilities */}
        <Card className="shadow-lg rounded-2xl">
          <CardHeader>
            <CardTitle>Top Vulnerabilities</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={topVulnerabilities}>
                <XAxis type="number" stroke="var(--foreground)" />
                <YAxis dataKey="type" type="category" stroke="var(--foreground)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--foreground)",
                    padding: "0px 5px",
                    fontSize: "13px",
                  }}
                  itemStyle={{
                    color: "var(--primary)",
                    fontWeight: 500,
                  }}
                />
                <Bar 
                  dataKey="count" 
                  fill="var(--primary)" 
                  radius={[0, 6, 6, 0]}
                  />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Vulnerability Severity */}
        <Card className="shadow-lg rounded-2xl">
          <CardHeader>
            <CardTitle>Vulnerability Severity</CardTitle>
          </CardHeader>
          <CardContent className="h-[280px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={vulnerabilitySeverity}>
                <CartesianGrid strokeDasharray="3 3" stroke="#303849a1" />
                <XAxis dataKey="severity" stroke="var(--foreground)" />
                <YAxis stroke="var(--foreground)" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "var(--card)",
                    border: "1px solid var(--foreground)",
                    padding: "0px 5px",
                    fontSize: "13px",
                  }}
                  itemStyle={{
                    color: "var(--primary)",
                    fontWeight: 500,
                  }}
                />
                <Bar dataKey="count" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Leaderboard */}
        <Card className="shadow-lg rounded-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-5 h-5 text-yellow-500" />
              Leaderboard
            </CardTitle>
          </CardHeader>

          <CardContent className="h-[280px] overflow-y-auto">
            <table className="w-full text-sm border-collapse">
              {/* Table Head */}
              <thead className="sticky top-0 z-10 border-b bg-card">
                <tr className="text-left ">
                  <th className="py-2 px-2">
                    <div className="flex items-center gap-1">
                      <Award className="w-4 h-4" /> Rank
                    </div>
                  </th>
                  <th className="py-2 px-2">
                    <div className="flex items-center gap-1">
                      <User className="w-4 h-4" /> Name
                    </div>
                  </th>
                  <th className="py-2 px-2">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500" /> Points
                    </div>
                  </th>
                  <th className="py-2 px-2">
                    <div className="flex items-center gap-1">
                      <TrendingUp className="w-4 h-4 text-green-500" /> Rep
                    </div>
                  </th>
                </tr>
              </thead>

              {/* Table Body */}
              <tbody>
                {leaderboard.map((user) => {
                  // Rank color styles
                  const rankColors: Record<number, string> = {
                    1: "text-yellow-500 font-bold",
                    2: "text-gray-400 font-semibold",
                    3: "text-amber-600 font-semibold",
                  };

                  return (
                    <tr
                      key={user.rank}
                      className={`transition-colors border-b last:border-none ${user.name === "You"
                        ? "bg-primary/10 font-semibold"
                        : "hover:bg-muted/50"
                        }`}
                    >
                      {/* Rank */}
                      <td className={`py-2 px-2 ${rankColors[user.rank] || ""}`}>
                        #{user.rank}
                      </td>

                      {/* Name */}
                      <td className="py-2 px-2 flex items-center gap-2">
                        <User className="w-4 h-4 text-primary" />
                        {user.name}
                        {user.name === "You" && (
                          <span className="ml-2 text-xs px-2 py-0.5 bg-primary text-primary-foreground rounded-full">
                            You
                          </span>
                        )}
                      </td>

                      {/* Points */}
                      <td className="py-2 px-2 font-medium">{user.points}</td>

                      {/* Reputation */}
                      <td className="py-2 px-2 text-muted-foreground">
                        {user.reputation}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </CardContent>
        </Card>


      </div>
    </div>
  );
}
