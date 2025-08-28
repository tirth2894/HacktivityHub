"use client"

import Navbar from "@/components/navbar/hackerNavbar"
import { ThemeToggle } from "@/components/theme-toggle"


export default function HackerLayout({
    children,
}: {
    children: React.ReactNode
}) {

    return (
        <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
            {/* Navbar */}
            <Navbar />

            {/* Theme Toggle */}
            <div className="fixed top-4 right-4 z-[60]">
                <ThemeToggle />
            </div>

            {/* Main Content */}
            <main className="flex-1 p-6 pt-16 max-w-7xl mx-auto w-full">{children}</main>
        </div>
    )
}
