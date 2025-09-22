"use client"

import AdminNavbar from "@/components/navbar/AdminNavbar"
import { ThemeToggle } from "@/components/theme-toggle"
import NotificationSidebar from "@/components/notification/page"
import { useState } from "react"

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  // Example notifications (replace with API/store later if needed)
  const [notifications, setNotifications] = useState([
    { id: 1, text: "New user registered 👤", time: "1h ago" },
    { id: 2, text: "System report generated 📊", time: "3h ago" },
    { id: 3, text: "Hacker dispute resolved ✅", time: "6h ago" },
    { id: 4, text: "Bug report flagged ⚠️", time: "1d ago" },
  ])

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col relative overflow-hidden">
      {/* Navbar */}
      <AdminNavbar />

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
