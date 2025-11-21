"use client";

import { useState } from "react";
import { useEffect, useRef } from "react";
import {
  Card,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import Image from "next/image";
import { ArrowDown, Plus, Send, EllipsisVertical } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuPortal,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { fetchMessages, ChatMessage } from "@/lib/fetchMessages";

// Assume 'selectedReport', 'handleSeverityChange', and 'handleMarkAs' are available
// Assume 'menuOpen' and 'setMenuOpen' state is used to control the top-level menu

// Report type
type Report = {
  id: string;
  title: string;
  bugType?: string;
  hackerName: string;
  companyName: string;
  programName?: string;
  rewardPoints: number;
  severity: "Low" | "Medium" | "High" | "Critical";
  status: "Open" | "Closed" | "In Review" | "Resolved";
  date: string;
  description?: string;
  impact?: string;
  stepsToReproduce?: string;
  remediation?: string;
  affectedEndpoints?: string[];
  isPublic?: boolean;
  // disclosureDate?: string;
  createdAt?: string;
  updatedAt?: string;

  resolvedDate?: string | null;
  evidence?: { type: string; url: string }[];
  cvssScore?: number;
  references?: string[];
  tags?: string[];
  comments?: {
    sender: string;
    role: string;
    image?: string;
    message: string;
    timestamp: string;
  }[];
};



// Deterministic date/time formatting to avoid SSR/client hydration mismatches
const formatTime = (iso: string) => {
  try {
    const d = new Date(iso);
    const h = d.getHours();
    const m = d.getMinutes();
    const hh = ((h + 11) % 12) + 1; // 12-hour format
    const mm = m.toString().padStart(2, '0');
    const ampm = h >= 12 ? 'PM' : 'AM';
    return `${hh.toString().padStart(2, '0')}:${mm} ${ampm}`;
  } catch (e) {
    console.error("Error formatting time:", e);
    return iso;
  }
};

// const reports: Report[] = [
//   {
//     id: "1",
//     title: "Stored XSS in user profile",
//     hacker: "Alice",
//     company: "BugCorp",
//     reward: 1500,
//     severity: "High",
//     status: "Open",
//     date: "2025-08-15",
//     summary:
//       "The vulnerability allowed persistent XSS in user profile bios, affecting all users visiting the profile page.",
//     impact:
//       "Attackers could steal session cookies, impersonate users, or deliver malicious payloads to thousands of customers.",
//     steps: [
//       "Log in and go to your profile settings.",
//       "Insert `<script>alert('XSS')</script>` in the bio field.",
//       "Save and reload the profile page — the script executes.",
//     ],
//     remediation:
//       "Sanitize all user inputs using a whitelist approach, and implement output encoding before rendering content.",
//     affectedAssets: ["https://bugcorp.com/profile", "Mobile App Profile Screen"],
//     disclosureDate: "2025-08-15",
//     resolvedDate: null,
//     attachments: [
//       { type: "screenshot", url: "/proof/xss-profile.png" },
//       { type: "poc", url: "/proof/xss-poc.html" },
//     ],
//     cvssScore: 7.5,
//     references: [
//       "https://owasp.org/Top10/A03_2021-Injection/",
//       "https://developer.mozilla.org/en-US/docs/Web/API/Document/cookie",
//     ],
//     tags: ["XSS", "Injection", "Web App"],
//     comments: [
//       {
//         sender: "Alice",
//         role: "Hacker",
//         message: "Found a stored XSS in profile bios, POC attached.",
//         timestamp: "2025-08-15T10:30:00Z",
//       },
//       {
//         sender: "BugCorp Security Team",
//         role: "Company",
//         image: "/temp.png",
//         message: "Thanks for reporting! We are validating this.",
//         timestamp: "2025-08-15T12:45:00Z",
//       },
//     ],
//   },
//   {
//     id: "2",
//     title: "SQL Injection in Login",
//     hacker: "John Doe",
//     company: "BugCorp",
//     reward: 500,
//     severity: "High",
//     status: "Closed",
//     date: "2025-08-15",
//     summary:
//       "The login form was vulnerable to SQL Injection, allowing attackers to bypass authentication.",
//     impact:
//       "Attackers could log in as any user without valid credentials, exposing sensitive accounts.",
//     steps: [
//       "Open the login page.",
//       "Enter `admin' OR '1'='1 --` as the username and any password.",
//       "Login bypasses authentication and grants access.",
//     ],
//     remediation:
//       "Use parameterized queries (prepared statements) to prevent SQL injection attacks.",
//     affectedAssets: ["https://bugcorp.com/login", "Internal Auth Service"],
//     disclosureDate: "2025-08-15",
//     resolvedDate: "2025-08-16",
//     attachments: [
//       { type: "screenshot", url: "/proof/sql-injection-login.png" },
//       { type: "poc", url: "/proof/sql-injection-poc.txt" },
//     ],
//     cvssScore: 8.1,
//     references: [
//       "https://owasp.org/Top10/A03_2021-Injection/",
//       "https://owasp.org/www-community/attacks/SQL_Injection",
//     ],
//     tags: ["SQLi", "Authentication", "Critical"],
//     comments: [
//       {
//         sender: "John Doe",
//         role: "Hacker",
//         message: "Found an SQL Injection vulnerability in the login form.",
//         timestamp: "2025-08-15T11:00:00Z",
//       },
//       {
//         sender: "BugCorp Security Team",
//         role: "Company",
//         message: "Patched and closed. Thank you for the report.",
//         timestamp: "2025-08-16T09:00:00Z",
//       },
//     ],
//   },
//   {
//     id: "3",
//     title: "Privilege Escalation in Dashboard",
//     hacker: "Alice Smith",
//     company: "BugCorp",
//     reward: 800,
//     severity: "Critical",
//     status: "In Review",
//     date: "2025-08-20",
//     summary:
//       "Privilege escalation vulnerability in the admin dashboard allowed unauthorized users to gain admin rights.",
//     impact:
//       "Attackers could gain administrative access, modify sensitive data, and control other user accounts.",
//     steps: [
//       "Log in as a standard user.",
//       "Intercept request to `/dashboard/settings`.",
//       "Modify role parameter to `admin` and resend.",
//       "Access is upgraded to administrator privileges.",
//     ],
//     remediation:
//       "Enforce proper access control checks on server-side and validate user roles.",
//     affectedAssets: ["https://bugcorp.com/dashboard", "Admin APIs"],
//     disclosureDate: "2025-08-20",
//     resolvedDate: null,
//     attachments: [
//       { type: "screenshot", url: "/proof/priv-esc-dashboard.png" },
//     ],
//     cvssScore: 9.0,
//     references: [
//       "https://owasp.org/Top10/A05_2021-Security_Misconfiguration/",
//     ],
//     tags: ["Privilege Escalation", "Access Control"],
//     comments: [
//       {
//         sender: "Alice Smith",
//         role: "Hacker",
//         message: "I was able to escalate my privileges to an admin account.",
//         timestamp: "2025-08-20T14:20:00Z",
//       },
//     ],
//   },
//   {
//     id: "4",
//     title: "CSRF on Payment Page",
//     hacker: "David Miller",
//     company: "BugCorp",
//     reward: 300,
//     severity: "Medium",
//     status: "Closed",
//     date: "2025-08-25",
//     summary:
//       "The payment page was vulnerable to CSRF attacks, allowing unauthorized transactions.",
//     impact:
//       "Attackers could trick users into unknowingly making payments on their behalf.",
//     steps: [
//       "Craft a malicious HTML form targeting `/payment/submit`.",
//       "Send link to logged-in victim.",
//       "Victim clicks, triggering unintended payment.",
//     ],
//     remediation:
//       "Implement anti-CSRF tokens and enforce same-site cookie attributes.",
//     affectedAssets: ["https://bugcorp.com/payment", "Payment Gateway APIs"],
//     disclosureDate: "2025-08-25",
//     resolvedDate: "2025-08-25",
//     attachments: [{ type: "poc", url: "/proof/csrf-payment-poc.html" }],
//     cvssScore: 6.1,
//     references: [
//       "https://owasp.org/Top10/A08_2021-CSRF/",
//     ],
//     tags: ["CSRF", "Payment", "Web App"],
//     comments: [
//       {
//         sender: "David Miller",
//         role: "Hacker",
//         message: "CSRF vulnerability on the payment processing page.",
//         timestamp: "2025-08-25T08:30:00Z",
//       },
//     ],
//   },
//   {
//     id: "5",
//     title: "SQL Injection in Login",
//     hacker: "John Doe",
//     company: "BugCorp",
//     reward: 500,
//     severity: "High",
//     status: "Closed",
//     date: "2025-08-15",
//     summary:
//       "The login form was vulnerable to SQL Injection, allowing attackers to bypass authentication.",
//     impact:
//       "Attackers could log in as any user without valid credentials, exposing sensitive accounts.",
//     steps: [
//       "Open the login page.",
//       "Enter `admin' OR '1'='1 --` as the username and any password.",
//       "Login bypasses authentication and grants access.",
//     ],
//     remediation:
//       "Use parameterized queries (prepared statements) to prevent SQL injection attacks.",
//     affectedAssets: ["https://bugcorp.com/login", "Internal Auth Service"],
//     disclosureDate: "2025-08-15",
//     resolvedDate: "2025-08-16",
//     attachments: [
//       { type: "screenshot", url: "/proof/sql-injection-login.png" },
//       { type: "poc", url: "/proof/sql-injection-poc.txt" },
//     ],
//     cvssScore: 8.1,
//     references: [
//       "https://owasp.org/Top10/A03_2021-Injection/",
//       "https://owasp.org/www-community/attacks/SQL_Injection",
//     ],
//     tags: ["SQLi", "Authentication", "Critical"],
//     comments: [
//       {
//         sender: "John Doe",
//         role: "Hacker",
//         message: "Found an SQL Injection vulnerability in the login form.",
//         timestamp: "2025-08-15T11:00:00Z",
//       },
//       {
//         sender: "BugCorp Security Team",
//         role: "Company",
//         message: "Patched and closed. Thank you for the report.",
//         timestamp: "2025-08-16T09:00:00Z",
//       },
//     ],
//   },
//   {
//     id: "6",
//     title: "Privilege Escalation in Dashboard",
//     hacker: "Alice Smith",
//     company: "BugCorp",
//     reward: 800,
//     severity: "Critical",
//     status: "In Review",
//     date: "2025-08-20",
//     summary:
//       "Privilege escalation vulnerability in the admin dashboard allowed unauthorized users to gain admin rights.",
//     impact:
//       "Attackers could gain administrative access, modify sensitive data, and control other user accounts.",
//     steps: [
//       "Log in as a standard user.",
//       "Intercept request to `/dashboard/settings`.",
//       "Modify role parameter to `admin` and resend.",
//       "Access is upgraded to administrator privileges.",
//     ],
//     remediation:
//       "Enforce proper access control checks on server-side and validate user roles.",
//     affectedAssets: ["https://bugcorp.com/dashboard", "Admin APIs"],
//     disclosureDate: "2025-08-20",
//     resolvedDate: null,
//     attachments: [
//       { type: "screenshot", url: "/proof/priv-esc-dashboard.png" },
//     ],
//     cvssScore: 9.0,
//     references: [
//       "https://owasp.org/Top10/A05_2021-Security_Misconfiguration/",
//     ],
//     tags: ["Privilege Escalation", "Access Control"],
//     comments: [
//       {
//         sender: "Alice Smith",
//         role: "Hacker",
//         message: "I was able to escalate my privileges to an admin account.",
//         timestamp: "2025-08-20T14:20:00Z",
//       },
//     ],
//   },
//   {
//     id: "7",
//     title: "CSRF on Payment Page",
//     hacker: "David Miller",
//     company: "BugCorp",
//     reward: 300,
//     severity: "Medium",
//     status: "Closed",
//     date: "2025-08-25",
//     summary:
//       "The payment page was vulnerable to CSRF attacks, allowing unauthorized transactions.",
//     impact:
//       "Attackers could trick users into unknowingly making payments on their behalf.",
//     steps: [
//       "Craft a malicious HTML form targeting `/payment/submit`.",
//       "Send link to logged-in victim.",
//       "Victim clicks, triggering unintended payment.",
//     ],
//     remediation:
//       "Implement anti-CSRF tokens and enforce same-site cookie attributes.",
//     affectedAssets: ["https://bugcorp.com/payment", "Payment Gateway APIs"],
//     disclosureDate: "2025-08-25",
//     resolvedDate: "2025-08-25",
//     attachments: [{ type: "poc", url: "/proof/csrf-payment-poc.html" }],
//     cvssScore: 6.1,
//     references: [
//       "https://owasp.org/Top10/A08_2021-CSRF/",
//     ],
//     tags: ["CSRF", "Payment", "Web App"],
//     comments: [
//       {
//         sender: "David Miller",
//         role: "Hacker",
//         message: "CSRF vulnerability on the payment processing page.",
//         timestamp: "2025-08-25T08:30:00Z",
//       },
//     ],
//   },
// ]


export default function ActivityPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [filter, setFilter] = useState<"All" | "Open" | "Closed" | "In Review" | "Resolved">("All");
  const [userId, setUserId] = useState<string | null>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    async function fetchUser() {
      try {
        const res = await fetch("/api/user/viewUser", {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
          },
        });

        if (!res.ok) {
          console.error("Error:", await res.json());
          setLoading(false);
          return;
        }

        const data = await res.json();
        console.log(data)
        setUserId(data.userId)
        setUser(data);
      } catch (err) {
        console.error("Fetch failed:", err);
      } finally {
        setLoading(false);
      }
    }

    fetchUser();
  }, []);
  useEffect(() => {
    if (!selectedReport?.id) return;

    const unsubscribe = fetchMessages(selectedReport.id, (msgs) => {
      setMessages(msgs);
    });

    return () => unsubscribe(); // cleanup listener when switching report
  }, [selectedReport?.id]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");

  const sendMessage = async (p0: { image?: File; message?: string }) => {
    if (!selectedReport || !(p0.message || p0.image)) return;

    try {
      // Create FormData
      const formData = new FormData();
      formData.append("reportId", selectedReport.id);
      formData.append("type", p0.image ? "image" : "text");
      formData.append("message", p0.message || "");

      if (p0.image) {
        formData.append("evidence", p0.image); // append the file
      }

      // Send request
      const res = await fetch("/api/chat/createChat", {
        method: "POST",
        body: formData, // note: no Content-Type header, browser sets it automatically
      });

      if (!res.ok) {
        const err = await res.json();
        console.error("Failed to send message:", err);
      } else {
        setNewMessage(""); // reset input
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const filteredReports = reports
    .filter((r) => filter === "All" || r.status === filter)
    .filter((r) =>
      (r.title ?? "").toLowerCase().includes(searchTerm.toLowerCase())
    );

  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);


  const fetchCompanyReports = async () => {
    try {
      const res = await fetch('/api/report/viewReport/viewCompanyReports/', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // ensures JWT/session cookies are sent
      });

      if (!res.ok) {
        console.error('Failed to fetch company reports:', res.statusText);
        return;
      }

      const data = await res.json();
      console.log(data)
      if (data.length > 0) {
        setSelectedReport(data[0]); // ✅ Automatically select first report
      }
      setReports(data);
    } catch (error) {
      console.error('Error fetching company reports:', error);
    } finally {
      setLoading(false);
    }
  };
useEffect(() => {
  async function loadReports() {
    await fetchCompanyReports();
  }

  loadReports();
}, []);


  const formatDate = (createdAt: any) => {
    if (!createdAt) return "N/A";

    // If Firestore Timestamp
    if (createdAt._seconds) {
      return new Date(createdAt._seconds * 1000).toLocaleString();
    }

    // If already string
    return new Date(createdAt).toLocaleString();
  };


  if (loading) return <p>Loading...</p>;
  return (
    <div className="p-6 max-w-7xl h-[78vh] bg-background text-foreground">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 space-y-4 sm:space-y-0">
        <h1 className="text-3xl text-primary font-bold">Activity</h1>
      </div>
      <div className="flex h-full">

        {/* Sidebar */}
        <div className="rounded-2xl overflow-hidden w-1/3 mr-6 border bg-card flex flex-col">

          <div className="">

            {/* 🔍 Search Bar */}
            <div className="px-3 py-4.5">
              <Input
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-input text-foreground text-sm"
              />
            </div>

            <Separator />

            {/* Filters */}
            <Tabs defaultValue="All" className="px-3 py-2">
              <TabsList className="grid grid-cols-5 gap-2 bg-transparent">
                {["All", "Open", "In Review", "Resolved", "Closed"].map((tab) => (
                  <TabsTrigger
                    key={tab}
                    value={tab}
                    onClick={() =>
                      setFilter(tab as "All" | "Open" | "Closed" | "In Review" | "Resolved")
                    }
                    className="px-1.5 py-1.5 text-xs font-medium 
               data-[state=active]:bg-primary/10 data-[state=active]:text-primary 
               bg-muted hover:bg-primary/10 hover:text-primary transition-all"
                  >
                    {tab}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>

          </div>

          {/* Report List */}
          <div className="flex-1 overflow-y-auto">
            {(() => {
              const results = filteredReports.filter((report) => {
                const term = searchTerm.toLowerCase();
                return (
                  report?.title.toLowerCase().includes(term) ||
                  (report?.description && report.description.toLowerCase().includes(term)) ||
                  report?.status?.toLowerCase().includes(term) ||
                  report?.companyName?.toLowerCase().includes(term) ||
                  report?.hackerName?.toLowerCase().includes(term)
                );
              });

              if (results.length === 0) {
                return (
                  <div className="p-4 h-full flex items-center justify-center text-muted-foreground text-sm">
                    No reports found
                  </div>
                );
              }

              return results.map((report) => (
                <div key={report.id} onClick={() => setSelectedReport(report)}>
                  <div
                    className={`p-4 cursor-pointer transition 
            hover:bg-muted/50 ${selectedReport?.id === report.id
                        ? "bg-muted border-l-4 border-primary font-medium"
                        : ""
                      }`}
                  >
                    {/* Top Row: Title + Date */}
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-sm truncate">{report.title}</span>
                    </div>

                    {/* Bottom Row: Summary + Status */}
                    <div className="flex justify-between items-center mt-0.5">
                      <p className="text-xs text-muted-foreground truncate max-w-[70%]">
                        {report.description}
                      </p>
                      <Badge className="text-xs px-2 py-1 bg-primary/10 text-primary font-medium">
                        {report.status}
                      </Badge>
                    </div>
                  </div>
                  <Separator />
                </div>
              ));
            })()}
          </div>


        </div>

        {/* Right Section */}
        <div className="flex-1 flex overflow-hidden rounded-2xl border flex-col bg-card h-full">
          {selectedReport ? (
            <div className="flex flex-col h-full ">
              {/* Title & Meta */}
              <div className="border-b p-6 border-border pb-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between">
                  <h2 className="text-2xl font-bold flex items-center gap-2">
                    {selectedReport.title}
                    <Badge
                      variant="secondary"
                      className="text-sm bg-primary/10 text-primary font-medium"
                    >
                      {selectedReport.severity}
                    </Badge>
                    <Badge
                      variant="secondary"
                      className="text-sm bg-primary/10 text-primary font-medium"
                    >
                      {selectedReport.status}
                    </Badge>
                  </h2>

                  <div className="flex items-center gap-2">
                    <div className="text-sm text-muted-foreground">
                      Reported by{" "}
                      <span className="font-semibold text-foreground">{selectedReport.hackerName}</span>{" "}
                      {/* On {selectedReport.date} */}
                    </div>

                    {/* Actions menu (3-dot) at top-right */}
                    <div className="relative">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <EllipsisVertical />
                        </DropdownMenuTrigger>
                        <DropdownMenuContent className="" align="end">
                          <DropdownMenuGroup>
                            <DropdownMenuSub>
                              <DropdownMenuSubTrigger>Change Servity</DropdownMenuSubTrigger>
                              <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                  <DropdownMenuItem>Critical</DropdownMenuItem>
                                  <DropdownMenuItem>High</DropdownMenuItem>
                                  <DropdownMenuItem>Medium</DropdownMenuItem>
                                  <DropdownMenuItem>Low</DropdownMenuItem>
                                </DropdownMenuSubContent>
                              </DropdownMenuPortal>
                            </DropdownMenuSub>

                            <DropdownMenuSub>
                              <DropdownMenuSubTrigger>Change Visibility</DropdownMenuSubTrigger>
                              <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                  <DropdownMenuItem>Private</DropdownMenuItem>
                                  <DropdownMenuItem>Public</DropdownMenuItem>
                                </DropdownMenuSubContent>
                              </DropdownMenuPortal>
                            </DropdownMenuSub>

                            <DropdownMenuSub>
                              <DropdownMenuSubTrigger>Mark As</DropdownMenuSubTrigger>
                              <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                  <DropdownMenuItem>Duplicate</DropdownMenuItem>
                                  <DropdownMenuItem>Not Aplicable</DropdownMenuItem>
                                  <DropdownMenuItem>Informative </DropdownMenuItem>
                                  <DropdownMenuItem>Resolved</DropdownMenuItem>
                                </DropdownMenuSubContent>
                              </DropdownMenuPortal>
                            </DropdownMenuSub>
                          </DropdownMenuGroup>


                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>
                  </div>

                </div>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 p-6 overflow-y-auto space-y-6">
                {/* Report Details */}
                <Card className="bg-card border border-border text-card-foreground rounded-lg p-4 space-y-4">
                  <h3 className="text-lg font-semibold mb-2">Report Details</h3>

                  {/* {selectedReport.companyName && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">
                        Company Name
                      </h4>
                      <p className="text-foreground">{selectedReport.companyName}</p>
                    </div>
                  )} */}

                  {selectedReport.programName && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">
                        Program Name
                      </h4>
                      <p className="text-foreground">{selectedReport.programName}</p>
                    </div>
                  )}
                  {selectedReport.rewardPoints !== undefined && selectedReport.rewardPoints !== null ? (
  <div>
    <h4 className="font-medium text-sm text-muted-foreground">
      Reward Points
    </h4>

    <p
      className={`font-semibold ${
        selectedReport.rewardPoints > 0
          ? "text-green-700"
          : selectedReport.rewardPoints < 0
            ? "text-red-700"
            : "text-foreground"
      }`}
    >
      {selectedReport.rewardPoints > 0
        ? `+${selectedReport.rewardPoints}`
        : selectedReport.rewardPoints < 0
          ? `-${Math.abs(selectedReport.rewardPoints)}`
          : "0"}
    </p>
  </div>
) : (
  <div>
    <h4 className="font-medium text-sm text-muted-foreground">
      Reward Points
    </h4>
    <p className="font-semibold text-foreground">None</p>
  </div>
)}

                  {selectedReport.bugType && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">
                        Bug Type
                      </h4>
                      <p className="text-foreground">{selectedReport.bugType}</p>
                    </div>
                  )}
                  {/* Summary */}
                  {selectedReport.description && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">
                        Summary
                      </h4>
                      <p className="text-foreground">{selectedReport.description}</p>
                    </div>
                  )}

                  {/* Impact */}
                  {selectedReport.impact && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">
                        Impact
                      </h4>
                      <p className="text-foreground">{selectedReport.impact}</p>
                    </div>
                  )}

                  {/* Steps to Reproduce */}
                  {selectedReport.stepsToReproduce && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">
                        Steps to Reproduce
                      </h4>
                      <ul className="list-disc list-inside text-foreground space-y-1">
                        {selectedReport.stepsToReproduce
                          .split(/\d+\.\s*/) // ✅ Split by "1. ", "2. ", etc.
                          .filter((step) => step.trim() !== '') // ✅ Remove empty strings
                          .map((step, i) => (
                            <li key={i}>{step.trim()}</li>
                          ))}
                      </ul>
                    </div>
                  )}


                  {/* Affected Endpoints */}
                  {selectedReport.affectedEndpoints && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">
                        Affected Assets
                      </h4>
                      <ul className="list-disc list-inside text-foreground space-y-1">
                        {selectedReport.affectedEndpoints.map((asset, i) => (
                          <li key={i}>{asset}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Disclosure & Resolution Dates */}
                  <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                    <p>
                      Created At:{" "}
                      {formatDate(selectedReport?.createdAt)}
                    </p>
                    <p>
                      Updated At:{" "}
                      {formatDate(selectedReport?.updatedAt)}

                    </p>
                    <p>
                      Visibility: {selectedReport?.isPublic ? "Public" : "Private"}
                    </p>

                  </div>

                  {/* CVSS Score */}
                  {/* {selectedReport.cvssScore && (
                  <p className="text-sm text-foreground">
                    <span className="font-medium text-muted-foreground">
                      CVSS Score:
                    </span>{" "}
                    {selectedReport.cvssScore}
                  </p>
                )} */}

                  {/* Attachments */}
                  {selectedReport.evidence && selectedReport.evidence.length > 0 && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">
                        Attachments
                      </h4>
                      <ul className="list-disc list-inside text-primary">
                        {selectedReport.evidence.map((file, i) => (
                          <li key={i}>
                            <a
                              href={file.url}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              {file.type}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* References */}
                  {/* {selectedReport.references && (
                  <div>
                    <h4 className="font-medium text-sm text-muted-foreground">
                      References
                    </h4>
                    <ul className="list-disc list-inside text-primary">
                      {selectedReport.references.map((ref, i) => (
                        <li key={i}>
                          <a href={ref} target="_blank" rel="noopener noreferrer">
                            {ref}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )} */}

                  {/* Tags */}
                  {selectedReport.tags && (
                    <div className="flex flex-wrap gap-2">
                      {selectedReport.tags.map((tag, i) => (
                        <Badge key={i} className="bg-muted text-muted-foreground">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
                </Card>

                {/* Comments Section */}
                <div className="relative">
                  <div
                    className="space-y-4"
                    ref={chatContainerRef}
                  >
                    {messages.map((c, i, arr) => {
                      const currentDate = new Date(c.createdAt).toDateString();
                      const prevDate =
                        i > 0 ? new Date(arr[i - 1].createdAt).toDateString() : null;

                      // Helper to format date (Today, Yesterday, or full date)
                      const formatDate = (date: Date) => {
                        const today = new Date();
                        const yesterday = new Date();
                        yesterday.setDate(today.getDate() - 1);

                        if (date.toDateString() === today.toDateString()) return "Today";
                        if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
                        return date.toLocaleDateString(undefined, {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        });
                      };

                      return (
                        <div key={i} className="space-y-2">
                          {/* Date Divider */}
                          {i === 0 || currentDate !== prevDate ? (
                            <div className="flex justify-center">
                              <span className="bg-muted text-muted-foreground text-xs px-3 py-1 rounded-full shadow">
                                {formatDate(new Date(c.createdAt))}
                              </span>
                            </div>
                          ) : null}

                          {/* Chat Bubble */}
                          <div
                            className={`flex ${c.senderId === userId ? "justify-end" : "justify-start"
                              }`}
                          >
                            <div
                              className={`px-4 py-2 rounded-2xl max-w-md shadow-md text-sm text-pretty ${c.senderId === userId
                                ? "bg-primary text-primary-foreground rounded-br-none"
                                : "bg-muted rounded-bl-none"
                                }`}
                            >
                              {/* Sender Name (if not 'You') */}
                              {c.senderId !== userId && (
                                <span className="block font-medium mb-1">{c.senderName}</span>
                              )}

                              {/* Message Text */}
                              {c.message && (
                                <p className="leading-snug break-words whitespace-pre-wrap">
                                  {c.message}
                                </p>
                              )}

                              {/* Image Message */}
                              {c.evidence && (
                                <div className="relative inline-block group mt-2">
                                  {/* Click to open full image */}
                                  <a href={c.evidence} target="_blank" rel="noopener noreferrer">
                                    <Image
                                      src={c.evidence}
                                      alt="chat-img"
                                      width={320}
                                      height={240}
                                      className="rounded-lg max-h-60 object-cover cursor-pointer"
                                      style={{ objectFit: "cover" }}
                                    />
                                  </a>

                                  {/* Download Button - visible on hover */}
                                  <a
                                    href={c.evidence}
                                    download
                                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                    <Button
                                      size="icon"
                                      className="bg-black/60 hover:bg-black/80 text-white rounded-full p-2 shadow-lg"
                                    >
                                      <ArrowDown className="h-4 w-4" />
                                    </Button>
                                  </a>
                                </div>
                              )}

                              {/* Timestamp */}
                              <span
                                className={`text-[10px] opacity-70 mt-1 block text-right ${c.senderId === userId
                                  ? "text-primary-foreground/80"
                                  : "text-muted-foreground/70"
                                  }`}
                              >
                                {new Date(c.createdAt).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                    {/* Dummy div for auto-scroll */}
                    <div ref={bottomRef}></div>
                  </div>
                </div>
              </div>


              {/* Input fixed at bottom */}
              <div className="p-4 border-t sticky bottom-0 border-border bg-background/80 backdrop-blur">
                <div className="flex items-center gap-3 w-full">
                  {/* Attach Button */}
                  <label className="cursor-pointer">
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = URL.createObjectURL(file);
                        if (file.type.startsWith("image/")) {
                          sendMessage({ image: file });
                        }
                      }}
                    />
                    <div className="flex items-center justify-center h-8 w-8 rounded-full bg-muted hover:bg-muted/80 transition-colors text-muted-foreground hover:text-foreground">
                      <Plus className="h-5 w-5" />
                    </div>
                  </label>
                  <div className="flex w-full items-center gap-2 rounded-full px-4 shadow-sm border border-border bg-card">


                    {/* Text Input */}
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Write a message..."
                      className="flex-1 border-0 bg-transparent focus-visible:ring-0 focus:outline-none text-sm"
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !e.shiftKey) {
                          e.preventDefault();
                          sendMessage({ message: newMessage });
                        }
                      }}
                    />

                  </div>
                  {/* Send Button */}
                  <Button
                    size="icon"
                    className="flex items-center justify-center rounded-full bg-primary hover:bg-primary/90 text-primary-foreground p-2 transition-colors"
                    onClick={() => sendMessage({ message: newMessage })}
                  >
                    <Send className="h-5" />
                  </Button>
                </div>
              </div>

            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground">
              Select a report to view details
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
