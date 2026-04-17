"use client";
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-explicit-any */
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
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { set } from "date-fns";



interface ReportPayload {
  id: string;
  title: string;
  description: string;
  stepsToReproduce: string;
  evidence: string[];
  affectedEndpoints: string[];
  rewardPoints: number;
  reputationChange: number;
  severity: string;
  status: string;
  isPublic: boolean;
  bugType: string;
  handledBy: string[];
  closedAt: {
    _seconds: number;
    _nanoseconds: number;
  };
  hackerIds: string[];
  programId: string;
  companyName: string;
  programName: string;
  hackerNames: string[];
  createdAt: {
    _seconds: number;
    _nanoseconds: number;
  };
  updatedAt: {
    _seconds: number;
    _nanoseconds: number;
  };
  impact?: string;
  tags?: string[];
  duplicateOf: string;
  similarReports?: string[];  // ADD THIS
}

interface FirestoreTimestamp {
  _seconds: number;
  _nanoseconds: number;
}

interface User {
  userId: string;
  username: string;
  email: string;
  role: "evaluator" | "hacker" | "admin"; // adjust if more roles exist
  profilePic: string;
  accountStatus: "active" | "inactive" | "banned"; // adjust if needed
  createdAt: FirestoreTimestamp;
  updatedAt: FirestoreTimestamp;
}

export default function ActivityPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<"All" | "Open" | "Closed" | "In Review" | "Resolved">("All");
  const [userId, setUserId] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [selectedReport, setSelectedReport] = useState<ReportPayload | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState("");
  const [isResolveDialogOpen, setIsResolveDialogOpen] = useState(false);
  const [rewardPoints, setRewardPoints] = useState("");
  const [pendingStatus, setPendingStatus] = useState<string | null>(null);
  const [resolving, setResolving] = useState(false);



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
  useEffect(() => {
    if (!selectedReport?.id) return;

    const unsubscribe = fetchMessages(selectedReport.id, (msgs) => {
      setMessages(msgs);
    });

    return () => unsubscribe(); // cleanup listener when switching report
  }, [selectedReport?.id]);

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

        const data: User = await res.json();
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
  console.log(1)
  const chatContainerRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [reports, setReports] = useState<ReportPayload[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isPossibleDupOpen, setIsPossibleDupOpen] = useState(false);
  const [possibleDuplicates, setPossibleDuplicates] = useState<ReportPayload[]>([]);

  // const filteredReports = filter === "All" ? reports : reports.filter((r) => r.status === filter);

  const filteredReports = reports
    .filter((r) => filter === "All" || r.status === filter)
    .filter((r) =>
      (r.title ?? "").toLowerCase().includes(searchTerm.toLowerCase())
    );


  useEffect(() => {
    if (bottomRef.current) {
      bottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  const fetchReports = async () => {
    try {
      setLoading(true);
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

      // ✅ data.reports is the actual array
      const reportArray = Array.isArray(data.reports) ? data.reports : [];
      console.log("Processed report array:", reportArray);
      setReports(reportArray);
      // if (reportArray.length > 0) {
      //   setSelectedReport(reportArray[0]);
      // }
      setSelectedReport((prev) => syncSelectedReport(reportArray, prev));

    } catch (error) {
      console.error("Error fetching evaluator reports:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const syncSelectedReport = (
    reports: ReportPayload[] | null,
    current: ReportPayload | null
  ) => {
    if (!reports?.length) return null;

    if (!current) return reports[0];

    return reports.find((r) => r.id === current.id) ?? reports[0];
  };

  function formatFirestoreTimestamp(timestamp: any) {
    if (!timestamp?._seconds) return "—";
    return new Date(timestamp._seconds * 1000).toLocaleString("en-IN", {
      timeZone: "Asia/Kolkata",
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  }

  const formatDate = (createdAt: any) => {
    if (!createdAt) return "N/A";

    // If Firestore Timestamp
    if (createdAt._seconds) {
      return new Date(createdAt._seconds * 1000).toLocaleString();
    }

    // If already string
    return new Date(createdAt).toLocaleString();
  };

  const handleSeverityChange = async (value: string) => {
    if (!selectedReport) return;

    const updated = {
      ...selectedReport,
      severity: value,
    };

    const res = await updateReport(updated);

    if (res.ok) {

      try {
        // Create FormData
        const formData = new FormData();
        formData.append("reportId", selectedReport.id);
        formData.append("type", "system");
        formData.append("message", "Changed severity to " + value + " by " + user?.username + ".");

        // Send request
        const res = await fetch("/api/chat/createChat", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const err = await res.json();
          console.error("Failed to send message:", err);
        } else {
          setNewMessage("");
        }
      } catch (error) {
        console.error("Error sending message:", error);
      }
    }

  };

  const handleVisibilityChange = async (value: string) => {
    if (!selectedReport) return;

    let updated = { ...selectedReport };

    if (value === "Public") {
      updated = {
        ...updated,
        isPublic: true,
      };
    }
    else if (value === "Private") {
      updated = {
        ...updated,
        isPublic: false,
      };
    }
    const res = await updateReport(updated);

    if (res.ok) {

      try {
        // Create FormData
        const formData = new FormData();
        formData.append("reportId", selectedReport.id);
        formData.append("type", "system");
        formData.append("message", "Changed visibility to " + value + " by " + user?.username + ".");

        // Send request
        const res = await fetch("/api/chat/createChat", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const err = await res.json();
          console.error("Failed to send message:", err);
        } else {
          setNewMessage("");
        }
      } catch (error) {
        console.error("Error sending message:", error);
      }
    }

  };

  const handleMarkAs = async (value: string) => {
    console.log("Marked as:", value);
    if (!selectedReport) return;
    console.log("Selected Report:", selectedReport);
    const updated = {
      ...selectedReport,
      status: value,
    };
    const res = await updateReport(updated);
    if (res.ok) {

      try {
        // Create FormData
        const formData = new FormData();
        formData.append("reportId", selectedReport.id);
        formData.append("type", "system");
        formData.append("message", "Changed report status to " + value + " by " + user?.username + ".");

        // Send request
        const res = await fetch("/api/chat/createChat", {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const err = await res.json();
          console.error("Failed to send message:", err);
        } else {
          setNewMessage("");
        }
      } catch (error) {
        console.error("Error sending message:", error);
      }
    }
    // updateReport({ status: value });
  };


  // Common update function

  const updateReport = async (data: ReportPayload) => {
    try {
      if (!data.id) throw new Error("Report ID is missing");

      const payload: Partial<ReportPayload> = {};

      const fields: (keyof ReportPayload)[] = [
        "id",
        "title",
        "description",
        "stepsToReproduce",
        "evidence",
        "affectedEndpoints",
        "rewardPoints",
        "reputationChange",
        "severity",
        "status",
        "isPublic",
        "bugType",
        "handledBy",
        "duplicateOf",
        "closedAt",
        "hackerIds",
        "programId",
        "companyName",
        "programName",
        "hackerNames",
        "createdAt",
        "updatedAt"
      ];

      fields.forEach((field) => {
        if (data[field] !== undefined) {
          payload[field] = data[field] as any;
        }
      });

      console.log(payload)
      const res = await fetch(`/api/report/updateReport/${data.id}`, {
        method: "PUT",
        credentials: "include",   // <- REQUIRED so cookies / JWT are sent
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });


      if (!res.ok) {
        const error = await res.json();
        console.error("Update failed:", error);
        throw new Error(error.message || "Failed to update report");
      }
      else {
        const updatedData = payload;

        setReports((prev) => {
          const updatedReports = prev.map((r) =>
            r.id === data.id ? { ...r, ...updatedData } : r
          );

          // keep selected report synced
          setSelectedReport((prevSelected) =>
            prevSelected?.id === data.id
              ? { ...prevSelected, ...updatedData }
              : prevSelected
          );

          return updatedReports;
        });
      }

      return res;

    } catch (error) {
      console.error("Error updating report:", error);
      throw error;
    }
  };




  const handlePossibleDuplicate = async () => {
    if (!selectedReport) return;

    if (isPossibleDupOpen) {
      setIsPossibleDupOpen(false);
      return;
    }

    setIsPossibleDupOpen(true);

    const similarIds: string[] = selectedReport.similarReports ?? [];

    if (similarIds.length === 0) {
      setPossibleDuplicates([]);
      return;
    }

    const matched = reports.filter((r) => similarIds.includes(r.id));
    const matchedIds = matched.map((r) => r.id);
    const missingIds = similarIds.filter((id) => !matchedIds.includes(id));

    if (missingIds.length === 0) {
      setPossibleDuplicates(matched);
      return;
    }

    try {
      const fetchedMissing = await Promise.all(
        missingIds.map((id) =>
          fetch(`/api/report/viewReport/${id}`, {
            credentials: "include",
          }).then((r) => (r.ok ? r.json() : null))
        )
      );
      const validFetched = fetchedMissing.filter(Boolean) as ReportPayload[];
      setPossibleDuplicates([...matched, ...validFetched]);
    } catch (err) {
      console.error("Failed to fetch similar reports:", err);
      setPossibleDuplicates(matched);
    }
  };
  useEffect(() => {
    setIsPossibleDupOpen(false);
    setPossibleDuplicates([]);
  }, [selectedReport?.id]);

  if (loading) return <p>Loading...</p>;
  return (
    <div className="p-3 sm:p-4 lg:p-6 max-w-7xl min-h-[78vh] bg-background text-foreground">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6 space-y-2 sm:space-y-0">
        <h1 className="text-2xl sm:text-3xl text-primary font-bold">Activity</h1>
      </div>
      <div className="flex flex-col lg:flex-row h-[110vh] lg:h-[70vh] gap-4 sm:gap-6">

        {/* Sidebar */}
        <div className="rounded-2xl overflow-hidden w-full lg:w-1/3 border bg-card flex flex-col max-h-[400px] lg:max-h-none">

          <div>
            {/* 🔍 Search Bar */}
            <div className="px-3 py-3 sm:py-4">
              <Input
                placeholder="Search reports..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="bg-input text-foreground text-sm"
              />
            </div>

            <Separator />

            {/* Filters */}
            <Tabs defaultValue="All" className="px-2 sm:px-3 py-2">
              <TabsList className="grid grid-cols-5 gap-1 sm:gap-2 bg-transparent w-full">
                {["All", "Open", "In Review", "Resolved", "Closed"].map((status) => (
                  <TabsTrigger
                    key={status}
                    value={status}
                    onClick={() =>
                      setFilter(status as "All" | "Open" | "Closed" | "In Review" | "Resolved")
                    }
                    className="px-1 sm:px-1.5 py-1.5 text-[10px] sm:text-xs font-medium 
                   data-[state=active]:bg-primary/10 data-[state=active]:text-primary 
                   bg-muted hover:bg-primary/10 hover:text-primary transition-all whitespace-nowrap"
                  >
                    {status}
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
                  report.title.toLowerCase().includes(term) ||
                  (report.description && report.description.toLowerCase().includes(term)) ||
                  report.status.toLowerCase().includes(term) ||
                  report.companyName.toLowerCase().includes(term) ||
                  report.hackerNames.some(name => name.toLowerCase().includes(term))
                );
              });

              if (results.length === 0) {
                return (
                  <div className="p-4 h-full flex items-center justify-center text-muted-foreground text-xs sm:text-sm">
                    No reports found
                  </div>
                );
              }

              return results.map((report) => (
                <div key={report.id} onClick={() => setSelectedReport(report)}>
                  <div
                    className={`p-3 sm:p-4 cursor-pointer transition 
                hover:bg-muted/50 ${selectedReport?.id === report.id
                        ? "bg-muted border-l-4 border-primary font-medium"
                        : ""
                      }`}
                  >
                    {/* Top Row: Title + Date */}
                    <div className="flex justify-between items-center">
                      <span className="font-medium text-xs sm:text-sm truncate">{report.title}</span>
                    </div>

                    {/* Bottom Row: Summary + Status */}
                    <div className="flex justify-between items-center mt-0.5">
                      <p className="text-[10px] sm:text-xs text-muted-foreground truncate max-w-[70%]">
                        {report.description}
                      </p>
                      <Badge className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5 sm:py-1 bg-primary/10 text-primary font-medium whitespace-nowrap">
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
        <div className="flex-1 flex overflow-hidden rounded-2xl border flex-col bg-card min-h-[500px] lg:h-full">
          {selectedReport ? (
            <div className="flex flex-col h-full">
              {/* Title & Meta */}
              <div className="border-b p-4 sm:p-6 border-border">
                <div className="flex justify-between gap-3">
                  <div className="flex flex-col gap-2">
                    {/* Title row — badges stay inline with title */}
                    {/* Title only */}
                    <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground">
                      {selectedReport.title}
                    </h2>

                    {/* Badges + button — now on their own line below title */}
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge className="px-2 py-0.5 text-xs bg-primary/10 text-primary font-medium whitespace-nowrap">
                        {selectedReport.severity}
                      </Badge>
                      <Badge className="px-2 py-0.5 text-xs bg-primary/10 text-primary font-medium whitespace-nowrap">
                        {selectedReport.status}
                      </Badge>
                      <button
                        onClick={handlePossibleDuplicate}
                        className={`text-xs px-3 py-1 rounded-xl border  transition-colors font-medium bg-primary/10 text-primary ${isPossibleDupOpen
                          ? "bg-blue-50 text-blue-700 border-blue-300 dark:bg-blue-950/30 dark:text-blue-400 dark:border-blue-700"
                          : "bg-muted text-muted-foreground border-border hover:bg-muted/80"
                          }`}
                      >
                        Possible Duplicate
                      </button>
                    </div>

                    {/* Duplicate Panel — NOW outside <h2>, inside its own row */}
                    {isPossibleDupOpen && (
                      <div className="rounded-xl border border-blue-200 bg-blue-50/60 dark:bg-blue-950/20 dark:border-blue-800 p-3 max-w-xl">
                        {/* Header row */}
                        <div className="flex items-center justify-between mb-2.5">
                          <div className="flex items-center gap-2">
                            <div className="h-2 w-2 rounded-full bg-blue-500" />
                            <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
                              {possibleDuplicates.length > 0
                                ? `${possibleDuplicates.length} possible duplicate${possibleDuplicates.length > 1 ? "s" : ""} found`
                                : "No possible duplicates found"}
                            </p>
                          </div>
                          <button
                            onClick={() => setIsPossibleDupOpen(false)}
                            className="text-blue-400 hover:text-blue-700 dark:hover:text-blue-200 transition-colors text-lg leading-none px-1"
                            aria-label="Close"
                          >
                            ×
                          </button>
                        </div>

                        {/* Duplicate cards */}
                        {possibleDuplicates.length > 0 && (
                          <div className="space-y-2">
                            {possibleDuplicates.map((dup) => (
                              <div
                                key={dup.id}
                                onClick={() => {
                                  setSelectedReport(dup);
                                  setIsPossibleDupOpen(false);
                                }}
                                className="cursor-pointer rounded-lg border border-blue-200 dark:border-blue-800 bg-white dark:bg-blue-950/40 p-2.5 hover:border-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/40 transition-all group"
                              >
                                <div className="flex items-center justify-between gap-2">
                                  <p className="text-sm font-medium truncate text-foreground group-hover:text-blue-700 dark:group-hover:text-blue-300 transition-colors">
                                    {dup.title}
                                  </p>
                                  <Badge className="text-[10px] px-1.5 py-0.5 bg-primary/10 text-primary whitespace-nowrap flex-shrink-0">
                                    {dup.status}
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground truncate mt-0.5">
                                  {dup.description}
                                </p>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <EllipsisVertical />
                        </DropdownMenuTrigger>

                        <DropdownMenuContent align="end">
                          <DropdownMenuGroup>

                            {/* Severity */}
                            <DropdownMenuSub>
                              <DropdownMenuSubTrigger>Change Severity</DropdownMenuSubTrigger>
                              <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                  <DropdownMenuItem onClick={() => handleSeverityChange("Critical")}>Critical</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleSeverityChange("High")}>High</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleSeverityChange("Medium")}>Medium</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleSeverityChange("Low")}>Low</DropdownMenuItem>
                                </DropdownMenuSubContent>
                              </DropdownMenuPortal>
                            </DropdownMenuSub>

                            {/* Visibility */}
                            <DropdownMenuSub>
                              <DropdownMenuSubTrigger>Change Visibility</DropdownMenuSubTrigger>
                              <DropdownMenuPortal>
                                <DropdownMenuSubContent>
                                  <DropdownMenuItem onClick={() => handleVisibilityChange("Private")}>Private</DropdownMenuItem>
                                  <DropdownMenuItem onClick={() => handleVisibilityChange("Public")}>Public</DropdownMenuItem>
                                </DropdownMenuSubContent>
                              </DropdownMenuPortal>
                            </DropdownMenuSub>

                            {/* Mark As */}
                            {selectedReport.status.toLowerCase() === "open" &&
                              <DropdownMenuSub>
                                <DropdownMenuSubTrigger>Mark As</DropdownMenuSubTrigger>
                                <DropdownMenuPortal>
                                  <DropdownMenuSubContent>
                                    <DropdownMenuItem onClick={() => handleMarkAs("Duplicate")}>Duplicate</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleMarkAs("Not Applicable")}>Not Applicable</DropdownMenuItem>
                                    <DropdownMenuItem onClick={() => handleMarkAs("Informative")}>Informative</DropdownMenuItem>
                                    <DropdownMenuItem
                                      onClick={() => {
                                        setPendingStatus("Resolved");
                                        setIsResolveDialogOpen(true);
                                      }}
                                    >
                                      Resolved
                                    </DropdownMenuItem>


                                  </DropdownMenuSubContent>
                                </DropdownMenuPortal>
                              </DropdownMenuSub>
                            }
                          </DropdownMenuGroup>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </div>

                    <Dialog
                      open={isResolveDialogOpen}
                      onOpenChange={(open) => {
                        if (!resolving) setIsResolveDialogOpen(open);
                      }}
                    >

                      <DialogContent className="max-w-sm">
                        <DialogHeader>
                          <DialogTitle>Enter Reward Points</DialogTitle>
                          <DialogDescription>
                            Add reward points for resolving this report.
                          </DialogDescription>
                        </DialogHeader>

                        <div className="space-y-4">
                          <input
                            type="number"
                            className="w-full border rounded-md p-2"
                            placeholder="Enter points"
                            value={rewardPoints}
                            onChange={(e) => setRewardPoints(e.target.value)}
                          />

                          <Button
                            className="w-full"
                            disabled={resolving}
                            onClick={async () => {
                              if (resolving || !pendingStatus || !selectedReport) return;

                              const points = Number(rewardPoints);

                              if (!points || points <= 0) {
                                alert("Reward points must be greater than 0");
                                return;
                              }

                              try {
                                setResolving(true);

                                const updated: ReportPayload = {
                                  ...selectedReport,
                                  status: pendingStatus,
                                  rewardPoints: points,
                                };

                                const res = await updateReport(updated);
                                if (!res.ok) throw new Error("Failed to resolve report");

                                // 🔔 System message (only after success)
                                const formData = new FormData();
                                formData.append("reportId", selectedReport.id);
                                formData.append("type", "system");
                                formData.append(
                                  "message",
                                  `Changed report status to ${pendingStatus} with ${points} reward points by ${user?.username}.`
                                );

                                await fetch("/api/chat/createChat", {
                                  method: "POST",
                                  body: formData,
                                });

                                // ✅ cleanup ONLY on success
                                setIsResolveDialogOpen(false);
                                setRewardPoints("");
                                setPendingStatus(null);

                              } catch (err) {
                                console.error("Resolve error:", err);
                                alert("Failed to resolve report. Please try again.");
                              } finally {
                                setResolving(false);
                              }
                            }}
                          >
                            {resolving ? "Submitting..." : "Submit"}
                          </Button>



                        </div>
                      </DialogContent>
                    </Dialog>

                  </div>

                </div>
                <div className="flex flex-col gap-1">
                  <div className="text-xs sm:text-sm text-muted-foreground">
                    Reported by{" "}
                    <span className="font-semibold text-foreground">{selectedReport.hackerNames?.join(', ') || 'None'}</span>{" "}
                    {/* On {selectedReport.date} */}
                  </div>

                </div>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 p-4 sm:p-6 overflow-y-auto space-y-4 sm:space-y-6">
                {/* Report Details */}
                <Card className="bg-card border border-border text-card-foreground rounded-lg p-3 sm:p-4 space-y-3 sm:space-y-4">
                  <h3 className="text-base sm:text-lg font-semibold mb-2">Report Details</h3>

                  {selectedReport.companyName && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">
                        Company Name
                      </h4>
                      <p className="text-foreground">{selectedReport.companyName}</p>
                    </div>
                  )}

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
                        className={`font-semibold ${selectedReport.rewardPoints > 0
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
                  {/* {selectedReport.impact && (
                        <div>
                          <h4 className="font-medium text-sm text-muted-foreground">
                            Impact
                          </h4>
                          <p className="text-foreground">{selectedReport.impact}</p>
                        </div>
                      )} */}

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
                          <li key={i}>
                            <a
                              href={asset}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 underline break-all"
                            >
                              {asset}
                            </a>
                          </li>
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
                              href={file}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              <Image
                                src={file}
                                alt={`Evidence ${i + 1}`}
                                className="w-full h-48 object-cover rounded"
                                width={320}
                                height={240}
                              />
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


                </Card>

                {/* Comments Section */}
                <div className="relative">
                  <div className="space-y-3 sm:space-y-4" ref={chatContainerRef}>
                    {messages.map((c, i, arr) => {
                      const currentDate = new Date(c.createdAt).toDateString();
                      const prevDate =
                        i > 0 ? new Date(arr[i - 1].createdAt).toDateString() : null;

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

                      const isSystem = c.type === "system";

                      return (
                        <div key={i} className="space-y-2">
                          {/* Date Divider */}
                          {i === 0 || currentDate !== prevDate ? (
                            <div className="flex justify-center">
                              <span className="bg-muted text-muted-foreground text-[10px] sm:text-xs px-2 sm:px-3 py-1 rounded-full shadow">
                                {formatDate(new Date(c.createdAt))}
                              </span>
                            </div>
                          ) : null}

                          {/* Chat Bubble */}
                          <div
                            className={`flex ${isSystem
                              ? "justify-center"
                              : c.senderId === userId
                                ? "justify-end"
                                : "justify-start"
                              }`}
                          >
                            <div
                              className={`px-3 sm:px-4 py-1.5 sm:py-2 rounded-2xl max-w-[85%] sm:max-w-md shadow-md text-xs sm:text-sm text-pretty 
                                                                    ${isSystem
                                  ? "bg-muted text-muted-foreground text-center font-medium rounded-md"
                                  : c.senderId === userId
                                    ? "bg-primary text-primary-foreground rounded-br-none"
                                    : "bg-muted rounded-bl-none"
                                }
                                                                  `}
                            >
                              {/* Sender Name */}
                              {!isSystem && c.senderId !== userId && (
                                <span className="block font-medium mb-1 text-xs sm:text-sm">{c.senderName}</span>
                              )}

                              {/* Message Text */}
                              {c.message && (
                                <p className="leading-snug break-words whitespace-pre-wrap">
                                  {c.message}
                                </p>
                              )}

                              {/* Image Message */}
                              {c.evidence && !isSystem && (
                                <div className="relative inline-block group mt-2">
                                  <a href={c.evidence} target="_blank" rel="noopener noreferrer">
                                    <Image
                                      src={c.evidence}
                                      alt="chat-img"
                                      width={320}
                                      height={240}
                                      className="rounded-lg max-h-48 sm:max-h-60 object-cover cursor-pointer w-full"
                                      style={{ objectFit: "cover" }}
                                    />
                                  </a>

                                  {/* Download Button */}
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
                              {!isSystem && (
                                <span
                                  className={`text-[9px] sm:text-[10px] opacity-70 mt-1 block text-right ${c.senderId === userId
                                    ? "text-primary-foreground/80"
                                    : "text-muted-foreground/70"
                                    }`}
                                >
                                  {new Date(c.createdAt).toLocaleTimeString([], {
                                    hour: "2-digit",
                                    minute: "2-digit",
                                  })}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    <div ref={bottomRef}></div>
                  </div>
                </div>

              </div>


              {/* Input fixed at bottom */}
              <div className="p-3 sm:p-4 border-t sticky bottom-0 border-border bg-background/80 backdrop-blur">
                <div className="flex items-center gap-2 sm:gap-3 w-full">
                  {/* Attach Button */}
                  <label className="cursor-pointer flex-shrink-0">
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
                      <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                    </div>
                  </label>
                  <div className="flex w-full items-center gap-2 rounded-full px-3 sm:px-4 shadow-sm border border-border bg-card">

                    {/* Text Input */}
                    <Input
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      placeholder="Write a message..."
                      className="flex-1 border-0 bg-transparent focus-visible:ring-0 focus:outline-none text-xs sm:text-sm"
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
                    className="flex items-center justify-center rounded-full bg-primary hover:bg-primary/90 text-primary-foreground p-2 transition-colors flex-shrink-0 h-8 w-8 sm:h-10 sm:w-10"
                    onClick={() => sendMessage({ message: newMessage })}
                  >
                    <Send className="h-4 w-4 sm:h-5 sm:w-5" />
                  </Button>
                </div>

              </div>

            </div>
          ) : (
            <div className="flex-1 flex items-center justify-center text-muted-foreground text-sm sm:text-base p-4 text-center">
              Select a report to view details
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
