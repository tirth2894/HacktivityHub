"use client"

import { useRouter } from "next/navigation"
import { Building2, Shield, Settings, ArrowRight } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

export default function RoleSelection() {
    const router = useRouter()

    const roles = [
        {
            id: "hacker",
            title: "Hacker",
            desc: "Report vulnerabilities & earn rewards.",
            path: "login/hacker",
            icon: <Shield className="w-6 h-6" />,
        },
        {
            id: "company",
            title: "Company",
            desc: "Launch programs and reward hackers.",
            path: "login/company",
            icon: <Building2 className="w-6 h-6" />,
        },
        {
            id: "admin",
            title: "Admin",
            desc: "Manage users & oversee reports.",
            path: "login/admin",
            icon: <Settings className="w-6 h-6" />,
        },
    ]

    return (
        <div className="flex flex-col min-h-screen items-center justify-center relative overflow-hidden bg-background px-6">

            {/* 🌌 Background Blobs */}
            <div className="absolute top-28 left-40 h-44 w-44 bg-primary -rotate-45 blur-3xl opacity-40 animate-pulse" />
            <div className="absolute top-2/3 right-32 h-44 w-44 bg-primary rotate-45 blur-3xl opacity-40 animate-pulse" />

            {/* 🌐 Navbar */}
            <nav className="absolute top-0 right-0 flex justify-end items-center px-6 py-4 z-20">
                <ThemeToggle />
            </nav>

            {/* Hero Text */}
            <h1 className="text-5xl md:text-6xl font-bold mb-14 text-center relative z-10">
                <p className="mb-4">
                    Together for {' '}
                    <span className="text-transparent  bg-clip-text bg-primary">
                        Security.
                    </span>
                </p>
                <p className="text-lg font-semibold md:text-xl text-muted-foreground max-w-2xl mb-6">
                    A platform uniting hackers and companies to build trust online.
                </p>
            </h1>

            {/* Role Cards */}
            <div className="flex flex-col md:flex-row gap-10 relative z-10">
                {roles.map((role) => (
                    <div
                        key={role.id}
                        onClick={() => router.push(role.path)}
                        className="group relative border bg-background rounded-2xl shadow-xl transition-all duration-300 hover:bg-primary/10 hover:text-primary p-7 w-60 cursor-pointer"
                    >
                        {/* Icon Circle */}
                        <div className="w-10 h-10 flex items-center justify-center rounded-full bg-white/10 mb-6">
                            {role.icon}
                        </div>
                        <h2 className="text-xl font-semibold mb-3">{role.title}</h2>
                        <p className="text-muted-foreground text-sm leading-relaxed">{role.desc}</p>

                        {/* Arrow */}
                        <div className="absolute bottom-6 right-6 opacity-70 group-hover:translate-x-1 group-hover:opacity-100 transition">
                            <ArrowRight className="w-6 h-6" />
                        </div>
                    </div>
                ))}
            </div>
        </div>
    )
}
