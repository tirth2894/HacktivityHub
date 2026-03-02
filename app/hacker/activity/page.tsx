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
import { ArrowDown, ExternalLink, Plus, Send } from "lucide-react";
import { Timestamp } from "firebase-admin/firestore";
import { fetchMessages, ChatMessage } from "@/lib/fetchMessages";
import { useSession } from "next-auth/react"
import { useParams } from "next/navigation"


// Report type
export interface Report {
  id: string;
  title: string;
  hackerIds: string[];
  hackerNames: string[];
  currentHackerId: string;
  currentHackerName: string;
  programName: string;
  rewardPoints: number;
  severity: "Low" | "Medium" | "High" | "Critical";
  status: "Open" | "Closed" | "In Review" | "Resolved";
  date: string;
  description?: string;
  impact?: string;
  evidence?: string[];
  stepsToReproduce?: string;
  remediation?: string;
  affectedEndpoints?: string[];
  disclosureDate?: string;
  resolvedDate?: string | null;
  attachments?: { type: string; url: string }[];
  companyName: string;
  bugType?: string;
  references?: string[];
  tags?: string[];
  updatedAt: Timestamp
  comments?: {
    sender: string;
    role: string;
    image?: string;
    message: string;
    timestamp: string;
  }[];
};

export default function ActivityPage() {

 const { data: session, status } = useSession()

  const id = session?.user?.id as string

  console.log("Viewing profile:", session?.user?.id)
  const isOwner = session?.user?.id === id

  function parseTimestamp(timestamp: any): string {
    if (
      typeof timestamp === 'object' &&
      timestamp !== null &&
      '_seconds' in timestamp
    ) {
      const date = new Date(timestamp._seconds * 1000); // Convert to JS Date
      return date.toLocaleString(); // Or .toDateString(), etc.
    }

    return 'Not resolved yet';
  }

  const [searchTerm, setSearchTerm] = useState("");
  const [selectedReport, setSelectedReport] = useState<Report | null>(null);
  const [filter, setFilter] = useState<"All" | "Open" | "Closed" | "In Review" | "Resolved">("All");
  const [allReports, setReports] = useState<Report[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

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


  useEffect(() => {
    const fetchReports = async () => {
      try {
        const res = await fetch(`/api/report/viewReport/viewHackerReports/${id}`);

        if (!res.ok) {
          throw new Error(`Error ${res.status}: ${await res.text()}`);
        }

        const data = await res.json();
        setReports(data);
        if (data.length > 0) {
          setSelectedReport(data[0]);
        }
        // setUserId(data.uid);
        // if (data.reports.length > 0) {
        //   setSelectedReport(data.reports[0]);
        // }
        console.log('Fetched reports:', data);
      } catch (err: any) {
        console.error('Failed to fetch reports:', err);
        setError(err.message || 'Unknown error');
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);
  const filteredReports = allReports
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
                <div className="flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row sm:items-start gap-2">
                    <h2 className="text-lg sm:text-xl lg:text-2xl font-bold flex flex-wrap items-center gap-2">
                      <span className="break-words">{selectedReport.title}</span>
                      <Badge
                        className="px-2 py-0.5 sm:py-1 text-xs bg-primary/10 text-primary font-medium whitespace-nowrap"
                      >
                        {selectedReport.severity}
                      </Badge>
                      <Badge
                        className="px-2 py-0.5 sm:py-1 text-xs bg-primary/10 text-primary font-medium whitespace-nowrap"
                      >
                        {selectedReport.status}
                      </Badge>
                    </h2>
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    <span className="text-xs sm:text-sm text-muted-foreground">
                      Reported to{" "}
                      <span className="font-semibold text-foreground">
                        {selectedReport.companyName}
                      </span>
                    </span>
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
                      <h4 className="font-medium text-xs sm:text-sm text-muted-foreground mb-1">
                        Company Name
                      </h4>
                      <p className="text-sm sm:text-base text-foreground break-words">{selectedReport.companyName}</p>
                    </div>
                  )}
                  {selectedReport.programName && (
                    <div>
                      <h4 className="font-medium text-xs sm:text-sm text-muted-foreground mb-1">
                        Program Name
                      </h4>
                      <p className="text-sm sm:text-base text-foreground break-words">{selectedReport.programName}</p>
                    </div>
                  )}
                  {selectedReport.hackerNames && selectedReport.hackerNames.length > 1 && (
                    <div>
                      <h4 className="font-medium text-xs sm:text-sm text-muted-foreground mb-1">
                        Collaborators
                      </h4>
                      <p className="text-sm sm:text-base text-foreground break-words">{
  selectedReport.hackerIds
    ?.map((id, index) => ({
      id,
      name: selectedReport.hackerNames[index],
    }))
    .filter(user => user.id !== selectedReport.currentHackerId)
    .map(user => user.name)
    .join(', ') || 'None'
}</p>
                    </div>
                  )}
                  {selectedReport.bugType && (
                    <div>
                      <h4 className="font-medium text-xs sm:text-sm text-muted-foreground mb-1">
                        Bug Type
                      </h4>
                      <p className="text-sm sm:text-base text-foreground break-words">{selectedReport.bugType}</p>
                    </div>
                  )}

                  {/* Summary */}
                  {selectedReport.rewardPoints !== undefined && selectedReport.rewardPoints !== null ? (
                    <div>
                      <h4 className="font-medium text-xs sm:text-sm text-muted-foreground mb-1">
                        Reward Points
                      </h4>

                      <p
                        className={`font-semibold text-sm sm:text-base ${selectedReport.rewardPoints > 0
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
                      <h4 className="font-medium text-xs sm:text-sm text-muted-foreground mb-1">
                        Reward Points
                      </h4>
                      <p className="font-semibold text-sm sm:text-base text-foreground">None</p>
                    </div>
                  )}

                  {selectedReport.description && (
                    <div>
                      <h4 className="font-medium text-xs sm:text-sm text-muted-foreground mb-1">
                        Summary
                      </h4>
                      <p className="text-sm sm:text-base text-foreground break-words">{selectedReport.description}</p>
                    </div>
                  )}

                  {/* Impact */}
                  {selectedReport.impact && (
                    <div>
                      <h4 className="font-medium text-xs sm:text-sm text-muted-foreground mb-1">
                        Impact
                      </h4>
                      <p className="text-sm sm:text-base text-foreground break-words">{selectedReport.impact}</p>
                    </div>
                  )}

                  {/* Steps to Reproduce */}
                  {selectedReport.stepsToReproduce && typeof selectedReport.stepsToReproduce === 'string' && (
                    <div>
                      <h4 className="font-medium text-xs sm:text-sm text-muted-foreground mb-1">
                        Steps to Reproduce
                      </h4>
                      <ul className="list-disc list-inside text-sm sm:text-base text-foreground space-y-1">
                        {selectedReport.stepsToReproduce
                          .split(/\d+\.\s*/)
                          .filter((step) => step.trim() !== '')
                          .map((step, i) => (
                            <li key={i} className="break-words">{step.trim()}</li>
                          ))}
                      </ul>
                    </div>
                  )}

                  {/* Remediation */}
                  {selectedReport.evidence && selectedReport.evidence.length > 0 && (
                    <section>
                      <h3 className="text-base sm:text-lg font-semibold flex items-center gap-2 mb-2">
                        <ExternalLink className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500 flex-shrink-0" /> Evidence
                      </h3>
                      <ul className="list-disc pl-4 sm:pl-6 space-y-2 text-sm sm:text-base text-muted-foreground">
                        {selectedReport.evidence.map((evidenceUrl: string | undefined, i: number) => (
                          <li key={i}>
                            <a
                              href={evidenceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline break-all"
                            >
                              Evidence {i + 1}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </section>
                  )}

                  {/* Affected Assets */}
                  {selectedReport.affectedEndpoints && (
                    <div>
                      <h4 className="font-medium text-xs sm:text-sm text-muted-foreground mb-1">
                        Affected Assets
                      </h4>
                      <ul className="list-disc list-inside text-sm sm:text-base text-foreground space-y-1">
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
                  <div className="flex flex-wrap gap-3 sm:gap-4 text-xs sm:text-sm text-muted-foreground">
                    <p>
                      Last Updated Date: {parseTimestamp(selectedReport.updatedAt)}
                    </p>
                  </div>

                  {/* Attachments */}
                  {selectedReport?.attachments && (
                    <div>
                      <h4 className="font-medium text-xs sm:text-sm text-muted-foreground mb-1">
                        Attachments
                      </h4>
                      <ul className="list-disc list-inside text-sm sm:text-base text-primary">
                        {selectedReport.attachments.map((file, i) => (
                          <li key={i} className="break-all">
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
                  {selectedReport?.references && (
                    <div>
                      <h4 className="font-medium text-xs sm:text-sm text-muted-foreground mb-1">
                        References
                      </h4>
                      <ul className="list-disc list-inside text-sm sm:text-base text-primary">
                        {selectedReport.references.map((ref, i) => (
                          <li key={i} className="break-all">
                            <a href={ref} target="_blank" rel="noopener noreferrer">
                              {ref}
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Tags */}
                  {selectedReport?.tags && (
                    <div className="flex flex-wrap gap-2">
                      {selectedReport.tags.map((tag, i) => (
                        <Badge key={i} className="bg-muted text-muted-foreground text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  )}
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
