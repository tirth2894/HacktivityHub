"use client"

import { ThemeToggle } from "@/components/theme-toggle"
import NotificationSidebar from "@/components/notification/page"
import { useState } from "react"
import CompanyNavbar from "@/components/navbar/CompanyNavbar"

export default function CompanyLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Example notifications (you can later connect this to backend)
  const [notifications, setNotifications] = useState([
    { id: 1, text: "New applicant joined your program ✅", time: "1h ago" },
    { id: 2, text: "Your team dashboard was updated 📊", time: "3h ago" },
    { id: 3, text: "A new report has been submitted 📝", time: "1d ago" },
  ])

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      {/* Company Navbar */}
      <CompanyNavbar />

      {/* Floating Right Controls */}
      <div className="fixed top-4 right-4 z-[60] flex items-center justify-center gap-3">
        <NotificationSidebar
          notifications={notifications}
          onClear={() => setNotifications([])}
        />
        <ThemeToggle />
      </div>

      {/* Main Content */}
      <main className="flex-1 p-6 pt-20 max-w-7xl mx-auto w-full">
        {children}
      </main>
    </div>
  )
}
