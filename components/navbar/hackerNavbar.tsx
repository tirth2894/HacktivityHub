"use client";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Building2,
  Activity,
  Trophy,
  Menu,
  LayoutDashboard,
  User,
  X,
  FileText
} from "lucide-react"; // updated icons
// import GoIcon // new icon for Community
import { FiUsers } from "react-icons/fi"; // using react-icons for Community

import Link from "next/link";
import { useState } from "react";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const pathname = usePathname();
  const { data: session,status } = useSession();
  if  (status === "loading") {
    return null; 
  }
  const navItems = [
    {
      name: "Profile",
      href: session?.user?.id
        ? `/hacker/profile/${session.user.id}`
        : "/auth/login",
      icon: User
    },
    { name: "Dashboard", href: "/hacker/dashboard", icon: LayoutDashboard },
    { name: "Programs", href: "/hacker/program", icon: Building2 },
    { name: "Activity", href: "/hacker/activity", icon: Activity },
    { name: "Reports", href: "/hacker/report", icon: FileText },
    { name: "Community", href: "/hacker/community", icon: FiUsers },
    { name: "LeaderBoard", href: "/hacker/leaderboard", icon: Trophy },
  ];

  return (
    <nav className="bg-background/95 backdrop-blur-md shadow-md fixed top-0 left-0 right-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-center h-16">
          {/* Desktop Nav */}
          <div className="hidden md:flex items-center space-x-6">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link key={item.name} href={item.href}>
                  <Button
                    variant="ghost"
                    className={cn(
                      "text-foreground hover:bg-primary/20 hover:text-primary transition-all duration-300 flex items-center gap-2 px-4 py-2",
                      isActive &&
                      "bg-primary/20 text-primary"
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    {item.name}
                  </Button>
                </Link>
              );
            })}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden absolute right-[50%]">
            <Button
              variant="ghost"
              className="text-foreground hover:bg-primary/10"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Dropdown */}
      {isOpen && (
        <div className="md:hidden absolute top-16 left-0 right-0 bg-card/95 backdrop-blur-md border-t border-border shadow-lg animate-in slide-in-from-top-2">
          <div className="flex flex-col space-y-1 p-3">
            {navItems.map((item) => {
              const isActive =
                pathname === item.href || pathname.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-3 px-4 py-2 rounded-md text-foreground hover:bg-background/20 hover:text-primary transition-all duration-300",
                    isActive && "bg-primary/20 text-primary font-medium"
                  )}
                  onClick={() => setIsOpen(false)}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* Gradient Bottom Border */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-primary/50 to-secondary/50" />
    </nav>
  );
}
