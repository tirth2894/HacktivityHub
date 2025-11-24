"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ChevronLeft, Share2, FileText, AlertTriangle, Shield, CalendarDays, Users } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const program = {
    title: "Web Application Security Program",
    visibility: "Public",
    status: "Active",
    startDate: "March 15, 2024",
    lastUpdated: "November 22, 2025",
    description:
        "We invite ethical hackers and security researchers to help secure our platform. This program covers all our web applications, APIs, and supporting infrastructure. Valid findings are rewarded based on severity and impact. We value responsible disclosure and fast response times.",
    scope: [
        "*.example.com",
        "api.example.com",
        "dashboard.example.com",
        "admin.example.com",
        "mobile.example.com",
        "*.staging.example.com",
    ],
    focusAreas: [
        "Cross-Site Scripting (XSS)",
        "SQL Injection",
        "Authentication & Authorization Bypass",
        "Server-Side Request Forgery (SSRF)",
        "Insecure Direct Object References (IDOR)",
        "Remote Code Execution",
        "Business Logic Vulnerabilities",
        "API Abuse & Rate Limiting Bypass",
    ],
    rules: [
        "Do not perform DoS/DDoS or brute force attacks",
        "Never access, modify, or delete customer data",
        "Do not use automated scanners at high volume",
        "Stop immediately if you gain unintended access",
        "No public disclosure without our approval",
        "No social engineering or physical attacks",
        "Respect rate limits and avoid disruptive testing",
    ],
};

const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    return `${months[date.getMonth()]} ${date.getDate()}, ${date.getFullYear()}`
}

export default function ProgramDetailPage() {
    const router = useRouter();
    

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        alert("Link copied!");
    };

    return (
        <div className="max-w-4xl mx-auto p-6 space-y-8">
            <Card className="shadow-xl rounded-2xl border border-border/40 bg-card/95 backdrop-blur">
                <CardHeader className="pb-4 border-b border-border/40">
                    <div className="flex items-center justify-between">
                        <Button variant="ghost" onClick={() => router.back()} className="h-10 w-10 p-0">
                            <ChevronLeft className="h-6 w-6" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={handleShare}>
                            <Share2 className="w-4 h-4 mr-1" /> Share
                        </Button>
                    </div>

                    <div className="flex items-center gap-4 mt-4">
                        <CardTitle className="text-3xl font-bold">{program.title}</CardTitle>
                        <Badge
                            variant={"outline"}
                            className="px-3 py-1 bg-primary text-white text-sm font-semibold rounded-full"
                        >
                            {program.status}
                        </Badge>
                    </div>

                    <div className="flex flex-wrap gap-4 mt-3 text-muted-foreground text-sm">
                        <div className="flex items-center gap-1">
                            <Shield className="w-4 h-4" />  {program.visibility.charAt(0).toUpperCase() + program.visibility.slice(1)} Program
                        </div>
                        <div className="flex items-center gap-1">
                            <CalendarDays className="w-4 h-4" />
                            Started: {formatDate(program.startDate)}
                        </div>
                        <div className="flex items-center gap-1">
                            <CalendarDays className="w-4 h-4" />
                            Updated: {formatDate(program.lastUpdated)}
                        </div>
                    </div>
                </CardHeader>

                <CardContent className="space-y-8 pt-6">

                    <section>
                        <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                            <FileText className="w-5 h-5 text-primary" /> Description
                        </h3>
                        <p className="text-muted-foreground leading-relaxed">
                            {program.description}
                        </p>
                    </section>

                    <section>
                        <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                            <Users className="w-5 h-5 text-blue-500" /> Scope
                        </h3>
                        <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                            {program.scope}


                        </ul>
                    </section>
                    <section>
                        <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                            <Users className="w-5 h-5 text-purple-500" /> Focus Areas
                        </h3>
                        <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                            {program.focusAreas
                               }
                        </ul>
                    </section>
                    <section>
                        <h3 className="text-lg font-semibold flex items-center gap-2 mb-2">
                            <AlertTriangle className="w-5 h-5 text-red-500" /> Rules
                        </h3>
                        <div className="bg-muted/50 p-4 rounded-lg">
                            <pre className="text-sm text-muted-foreground whitespace-pre-wrap font-sans">
                                {program.rules}
                            </pre>
                        </div>
                    </section>
                </CardContent>
            </Card>
        </div>
    );
}