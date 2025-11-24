"use client";

import { useParams, useRouter } from "next/navigation"
import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ArrowLeft, ArrowRight, ArrowUpDown, ChevronLeft, ChevronRight, Ghost } from "lucide-react";
import { set } from "date-fns";
type Program = {
    id: string
    title: string
    visibility: "Public" | "Private" | "VDP"
    status: "Active" | "Paused" | "Closed"
    reports: Array<any>
    rewardsPaid: number
    startDate: string
    lastUpdated: string
    description: string
    scope: string
    focusAreas: string
    rules: string
}
export default function ProgramReportPage() {
 
    const [search, setSearch] = useState("");
    const [sortField, setSortField] = useState<string | null>(null);
    const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");

    const [page, setPage] = useState(1);
    const [reports, setReports] = useState<any[]>([]);

    const [loading, setLoading] = useState(true);
    const params = useParams()
    const router = useRouter()
    const programId = params?.programId as string
    console.log(programId)

    useEffect(() => {
        if (!programId) return;
        setLoading(true);
        const fetchProgram = async () => {
            try {
                const res = await fetch(`/api/report/viewReport/viewProgramReports/${programId}`);
                if (!res.ok) {
                    throw new Error(`Failed to fetch program (${res.status})`);
                }
                const data = await res.json();
                console.log(data)
                const convertedReports = (data.reports || []).map((report: any) => ({
                    ...report,

                    createdAt: report.createdAt?._seconds
                        ? new Date(report.createdAt._seconds * 1000).toISOString()
                        : null,

                    updatedAt: report.updatedAt?._seconds
                        ? new Date(report.updatedAt._seconds * 1000).toISOString()
                        : null,

                    closedAt: report.closedAt?._seconds
                        ? new Date(report.closedAt._seconds * 1000).toISOString()
                        : null,
                }));


                setReports(convertedReports);
                console.log("Loaded program:", convertedReports);
            } catch (error) {
                console.error("Error loading program:", error);
            } finally {
                setLoading(false);
            }
        };

        fetchProgram();
    }, [programId]);
    const itemsPerPage = 5;



    const handleSort = (field: string) => {
        if (sortField === field) {
            setSortOrder(sortOrder === "asc" ? "desc" : "asc");
        } else {
            setSortField(field);
            setSortOrder("asc");
        }
    };

    const filteredData = reports
        .filter((item) =>
            item?.title.toLowerCase().includes(search.toLowerCase()) 
            // item.programTitle.toLowerCase().includes(search.toLowerCase())
        )
        .sort((a: any, b: any) => {
            if (!sortField) return 0;
            const x = a[sortField];
            const y = b[sortField];

            if (typeof x === "number" && typeof y === "number") {
                return sortOrder === "asc" ? x - y : y - x;
            }

            return sortOrder === "asc"
                ? String(x).localeCompare(String(y))
                : String(y).localeCompare(String(x));
        });

    const totalPages = Math.ceil(filteredData.length / itemsPerPage);
    const paginatedData = filteredData.slice((page - 1) * itemsPerPage, page * itemsPerPage);

    const goToPage = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) setPage(newPage);
    };

   if (loading) {
  return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="flex flex-col items-center gap-3">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-muted-foreground border-t-transparent"></div>
        <p className="text-muted-foreground text-sm">Loading reports...</p>
      </div>
    </div>
  );
}


 if (reports.length === 0 && !loading) {
  return (
    <div className="flex items-center justify-center h-[60vh]">
      <div className="text-center space-y-3">
        <Ghost className="mx-auto h-12 w-12 text-muted-foreground" />
        <h2 className="text-xl font-semibold">No Reports Found</h2>
        <p className="text-muted-foreground">
          There are no reports available for this program.
        </p>
      </div>
    </div>
  );
}

    return (
        <div className="p-4 sm:p-6 space-y-6 max-w-6xl mx-auto w-full">
            <h1 className="text-2xl sm:text-3xl font-bold mb-4">Program Report Summary</h1>

            <div className="flex flex-col sm:flex-row items-center gap-4 mb-4 w-full">
                <Input
                    placeholder="Search by program or report name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full sm:max-w-sm"
                />
            </div>

            <Card className="p-2 sm:p-4 overflow-x-auto">
                <Table className="min-w-[800px]">
                    <TableHeader>
                        <TableRow>
                            {/* <TableHead onClick={() => handleSort("programTitle")}>
                                <div className="flex justify-center items-center">
                                    Program Title <ArrowUpDown className="ml-1 h-4 w-4" />
                                </div>
                            </TableHead> */}
                            <TableHead onClick={() => handleSort("title")}>
                                <div className="flex justify-center items-center">
                                    Report Title <ArrowUpDown className="ml-1 h-4 w-4" />
                                </div>
                            </TableHead>
                            <TableHead onClick={() => handleSort("rewardPoints")}>
                                <div className="flex justify-center items-center">
                                    Rewards Paid <ArrowUpDown className="ml-1 h-4 w-4" />
                                </div>
                            </TableHead>
                            <TableHead>
                                <div className="flex justify-center items-center">
                                    Severity
                                </div>
                            </TableHead>
                            <TableHead>
                                <div className="flex justify-center items-center">
                                    Hackers
                                </div>
                            </TableHead>
                            <TableHead>
                                <div className="flex justify-center items-center">
                                    Reputation Change
                                </div>
                            </TableHead>
                            <TableHead>
                                <div className="flex justify-center items-center">
                                    Bug Type
                                </div>
                            </TableHead>
                            <TableHead onClick={() => handleSort("createdAt")}>
                                <div className="flex justify-center items-center">
                                    Submitted At <ArrowUpDown className="ml-1 h-4 w-4" />
                                </div>
                            </TableHead>
                        </TableRow>
                    </TableHeader>

                    <TableBody>
                        {paginatedData?.map((row, index) => (
                            <TableRow key={index}>
                                <TableCell className="font-semibold whitespace-nowrap">{row.title}</TableCell>
                                <TableCell>{row.rewardPoints}</TableCell>
                                <TableCell className="whitespace-nowrap"><Badge>{row.severity}</Badge></TableCell>
                                <TableCell>{row.hackerName}</TableCell>
                                <TableCell>{row.reputationChange}</TableCell>
                                <TableCell>{row.bugType}</TableCell>
                                <TableCell>{row.createdAt}</TableCell>

                                <TableCell>
                                    {/* <div className="flex gap-1 flex-wrap max-w-[140px]">
                                        {row.hackers.map((h) => (
                                            h + ", "
                                        ))}
                                    </div> */}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </Card>

            <div className="flex justify-center gap-4 items-center mt-4">

                <Button variant="ghost" size="icon" disabled={page === 1} onClick={() => goToPage(page - 1)} className="h-8 w-8">
                    <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm">
                    Page {page} of {totalPages}
                </span>
                <Button variant="ghost" size="icon" disabled={page === totalPages} onClick={() => goToPage(page + 1)} className="h-8 w-8">
                    <ChevronRight className="h-4 w-4" />
                </Button>
            </div>
        </div>
    );
}