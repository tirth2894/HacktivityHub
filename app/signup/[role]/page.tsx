"use client"

import { useParams, useRouter } from "next/navigation"
import { useState } from "react"
import { Shield, Building2, Settings, Mail, Lock, User, Eye, EyeOff } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"
import { ReactNode } from "react"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"

type RoleInfo = {
    icon: ReactNode
    title: string
    desc: string
}

export default function SignupPage() {
    const { role } = useParams() as { role: string }
    const router = useRouter()

    const [name, setName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [showPassword, setShowPassword] = useState(false)

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        if (password !== confirmPassword) {
            alert("Passwords do not match!")
            return
        }
        console.log(`${role} signup:`, { name, email, password })
        router.push(`/${role}/dashboard`)
    }

    // Role-based UI
    const roleData: Record<string, RoleInfo> = {
        hacker: {
            icon: <Shield className="w-10 h-10 text-primary" />,
            title: "Hacker Signup",
            desc: "Join the platform to report vulnerabilities & earn rewards.",
        },
        company: {
            icon: <Building2 className="w-10 h-10 text-primary" />,
            title: "Company Signup",
            desc: "Create a company account to launch bug bounty programs.",
        },
        admin: {
            icon: <Settings className="w-10 h-10 text-primary" />,
            title: "Admin Signup",
            desc: "Register an admin account to manage users and reports.",
        },
    }

    const { icon, title, desc } = roleData[role] || roleData.hacker

    return (
        <div className="flex min-h-screen items-center justify-center relative bg-background overflow-hidden px-4">
            {/* 🎨 Background gradient blobs */}
            <div className="absolute top-28 left-40 h-44 w-44 bg-primary -rotate-45 blur-3xl opacity-40 animate-pulse" />
            <div className="absolute top-2/3 right-32 h-44 w-44 bg-primary rotate-45 blur-3xl opacity-40 animate-pulse" />

            <nav className="absolute top-0 right-0 flex justify-end items-center px-6 py-4 z-20">
                <ThemeToggle />
            </nav>

            {/* Signup Card */}
            <Card className="w-full max-w-md bg-background/70 backdrop-blur-xl shadow-2xl border">
                <CardHeader className="flex flex-col items-center text-center">
                    <div className="w-16 h-16 flex items-center justify-center rounded-full bg-primary/10 mb-4 animate-pulse">
                        {icon}
                    </div>
                    <CardTitle className="text-2xl">{title}</CardTitle>
                    <CardDescription>{desc}</CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Name */}
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <div className="relative">
                                <User className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                                <Input
                                    id="name"
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="pl-10 focus-visible:ring-1 focus-visible:border-primary"
                                    required
                                />
                            </div>
                        </div>

                        {/* Email */}
                        <div className="space-y-2">
                            <Label htmlFor="email">Email</Label>
                            <div className="relative">
                                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    className="pl-10 focus-visible:ring-1 focus-visible:border-primary"
                                    required
                                />
                            </div>
                        </div>

                        {/* Password */}
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                                <Input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    className="pl-10 pr-10 focus-visible:ring-1 focus-visible:border-primary"
                                    required
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowPassword(!showPassword)}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary"
                                >
                                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                                </button>
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <div className="relative">
                                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
                                <Input
                                    id="confirmPassword"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    className="pl-10 pr-10 focus-visible:ring-1 focus-visible:border-primary"
                                    required
                                />
                            </div>
                        </div>

                        {/* Submit */}
                        <Button type="submit" className="w-full">
                            Sign Up
                        </Button>
                    </form>

                    {/* Extra options */}
                    <div className="flex justify-between items-center mt-6 text-sm text-muted-foreground">
                        <Button
                            variant="link"
                            className="px-0 font-normal"
                            onClick={() => router.push(`/login/${role}`)}
                        >
                            Already have an account?
                        </Button>

                        <Button
                            variant="link"
                            className="px-0 font-normal"
                            onClick={() => router.push("#")}
                        >
                            Forgot Password?
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
