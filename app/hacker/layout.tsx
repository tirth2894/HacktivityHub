"use client"

import Navbar from "@/components/navbar/hackerNavbar"
import { ThemeToggle } from "@/components/theme-toggle"
import NotificationSidebar from "@/components/notification/page"  // <-- import here
import { useState } from "react"

export default function HackerLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Example notifications (later you can fetch or use store)
  const [notifications, setNotifications] = useState([
    { id: 1, text: "Your report was approved ✅", time: "2h ago" },
    { id: 2, text: "You gained +20 reputation 🎉", time: "5h ago" },
    { id: 3, text: "New bounty available from BugCorp 💰", time: "1d ago" },
    { id: 4, text: "Your report was approved ✅", time: "2h ago" },
    { id: 5, text: "You gained +20 reputation 🎉", time: "5h ago" },
    { id: 6, text: "New bounty available from BugCorp 💰", time: "1d ago" },
  ])

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      {/* Navbar */}
      <Navbar />

      {/* Floating Right Controls */}
      <div className="fixed top-4 right-4 z-[60] flex items-center justify-center gap-3">
        <NotificationSidebar
          notifications={notifications}
          onClear={() => setNotifications([])}
        />
        <ThemeToggle />
      </div>

      {/* Main Content */}
      <main className="flex-1 p-6 pt-20 max-w-7xl mx-auto w-full">{children}</main>
    </div>
  )
}
