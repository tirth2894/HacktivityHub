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



// Report type
type Report = {
  id: string;
  title: string;
  hackerName: string;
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
  const [user, setUser] = useState<any>(null);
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
        const res = await fetch('/api/report/viewReport/viewHackerReports');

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
                {["All", "Open", "In Review", "Resolved", "Closed"].map((status) => (
                  <TabsTrigger
                    key={status}
                    value={status}
                    onClick={() =>
                      setFilter(status as "All" | "Open" | "Closed" | "In Review" | "Resolved")
                    }
                    className="px-1.5 py-1.5 text-xs font-medium 
               data-[state=active]:bg-primary/10 data-[state=active]:text-primary 
               bg-muted hover:bg-primary/10 hover:text-primary transition-all"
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
                  report.hackerName.toLowerCase().includes(term)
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
                      className={`${selectedReport.severity === "Critical"
                        ? "bg-destructive text-destructive-foreground"
                        : selectedReport.severity === "High"
                          ? "bg-chart-5 text-white"
                          : selectedReport.severity === "Medium"
                            ? "bg-chart-4 text-black"
                            : "bg-chart-1 text-white"
                        }`}
                    >
                      {selectedReport.severity}
                    </Badge>
                  </h2>
                  <div className="mt-2 md:mt-0 flex flex-col md:flex-col md:items-left gap-4 ">

                    <span className="text-sm text-muted-foreground">
                      Reported to{" "}
                      <span className="font-semibold text-foreground">
                        {selectedReport.companyName}
                      </span>{" "}
                      {/* On {selectedReport.closedAt} */}
                    </span>
                  </div>

                </div>
              </div>

              {/* Scrollable content */}
              <div className="flex-1 p-6 overflow-y-auto space-y-6">
                {/* Report Details */}
                <Card className="bg-card border border-border text-card-foreground rounded-lg p-4 space-y-4">
                  <h3 className="text-lg font-semibold mb-2">Report Details</h3>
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
                  {selectedReport.bugType && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">
                        Bug Type
                      </h4>
                      <p className="text-foreground">{selectedReport.bugType}</p>
                    </div>
                  )}

                  {/* Summary */}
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
                  {selectedReport.stepsToReproduce && typeof selectedReport.stepsToReproduce === 'string' && (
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


                  {/* Remediation */}
                  {selectedReport.evidence && selectedReport.evidence.length > 0 && (
                    <section>
                      <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                        <ExternalLink className="w-5 h-5 text-purple-500" /> Evidence
                      </h3>
                      <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                        {selectedReport.evidence.map((evidenceUrl: string | undefined, i: number) => (
                          <li key={i}>
                            <a
                              href={evidenceUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:underline"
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
                    {/* <p>
                      Disclosure Date: {selectedReport.disclosureDate || "N/A"}
                    </p> */}
                    <p>
                      Last Updated Date: {parseTimestamp(selectedReport.updatedAt)}
                    </p>
                  </div>


                  {/* Attachments */}
                  {selectedReport?.attachments && (
                    <div>
                      <h4 className="font-medium text-sm text-muted-foreground">
                        Attachments
                      </h4>
                      <ul className="list-disc list-inside text-primary">
                        {selectedReport.attachments.map((file, i) => (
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
                  {selectedReport?.references && (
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
                  )}

                  {/* Tags */}
                  {selectedReport?.tags && (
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
                  <div className="space-y-4" ref={chatContainerRef}>
                    {messages.map((c, i, arr) => {
                      const currentDate = new Date(c.createdAt).toDateString();
                      const prevDate =
                        i > 0 ? new Date(arr[i - 1].createdAt).toDateString() : null;

                      // Helper to format date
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
                              <span className="bg-muted text-muted-foreground text-xs px-3 py-1 rounded-full shadow">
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
                              className={`px-4 py-1 rounded-2xl max-w-md shadow-md text-sm text-pretty 
                                                ${isSystem
                                  ? "bg-muted text-muted-foreground text-center font-medium rounded-md"
                                  : c.senderId === userId
                                    ? "bg-primary text-primary-foreground rounded-br-none"
                                    : "bg-muted rounded-bl-none"
                                }
                                              `}
                            >
                              {/* Sender Name (except system messages & except your own messages) */}
                              {!isSystem && c.senderId !== userId && (
                                <span className="block font-medium mb-1">{c.senderName}</span>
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

                              {/* Timestamp (hide for system messages) */}
                              {!isSystem && (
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
                              )}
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
