"use client"

import EvaluatorNavbar from "@/components/navbar/EvaluatorNavbar"
import { ThemeToggle } from "@/components/theme-toggle"
import NotificationSidebar from "@/components/notification/page"
import { useState } from "react"

export default function EvaluatorLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Example notifications (replace with API/store later if needed)
  const [notifications, setNotifications] = useState([
    { id: 1, text: "New evaluation assigned 📝", time: "30m ago" },
    { id: 2, text: "Activity updated 🔄", time: "2h ago" },
    { id: 3, text: "Reminder: Complete review ⏰", time: "5h ago" },
  ])

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      {/* Navbar */}
      <EvaluatorNavbar />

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
