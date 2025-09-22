"use client"

import { useRouter } from "next/navigation"
import { useState, useRef, useEffect } from "react"
import { Key } from "lucide-react"
import { ThemeToggle } from "@/components/theme-toggle"

import {
    Card,
    CardHeader,
    CardTitle,
    CardDescription,
    CardContent,
} from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"

export default function TwoFA() {
    const router = useRouter()
    const [otp, setOtp] = useState(["", "", "", ""])
    const inputsRef = useRef<HTMLInputElement[]>([])

    // Auto focus first empty input when OTP changes
    useEffect(() => {
        const firstEmpty = otp.findIndex((v) => v === "")
        if (firstEmpty !== -1 && inputsRef.current[firstEmpty]) {
            inputsRef.current[firstEmpty].focus()
        }
    }, [otp])

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>, idx: number) => {
        const value = e.target.value.slice(-1) // keep only last character
        const newOtp = [...otp]
        newOtp[idx] = value
        setOtp(newOtp)

        // Move to next input if exists
        if (value && idx < inputsRef.current.length - 1) {
            inputsRef.current[idx + 1].focus()
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, idx: number) => {
        if (e.key === "Backspace" && !otp[idx] && idx > 0) {
            const prevInput = inputsRef.current[idx - 1]
            prevInput.focus()
            const newOtp = [...otp]
            newOtp[idx - 1] = ""
            setOtp(newOtp)
        }
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault()
        const code = otp.join("")
        console.log("Entered 2FA code:", code)
        router.push("/hacker/dashboard") 
    }

    return (
        <div className="flex min-h-screen items-center justify-center relative bg-background px-4">
            {/* Background blobs */}
            <div className="absolute top-28 left-40 h-44 w-44 bg-primary -rotate-45 blur-3xl opacity-40 animate-pulse" />
            <div className="absolute top-2/3 right-32 h-44 w-44 bg-primary rotate-45 blur-3xl opacity-40 animate-pulse" />

            {/* Navbar */}
            <nav className="absolute top-0 right-0 flex justify-end items-center px-6 py-4 z-20">
                <ThemeToggle />
            </nav>

            <Card className="w-full max-w-sm shadow-2xl border backdrop-blur-xl bg-background/70">
                <CardHeader className="text-center">
                    <div className="w-16 h-16 mx-auto flex items-center justify-center rounded-full bg-primary/10 mb-4 animate-pulse">
                        <Key className="w-8 h-8 text-primary" />
                    </div>
                    <CardTitle>Enter 2FA Code</CardTitle>
                    <CardDescription>Enter the 4-digit code sent to you</CardDescription>
                </CardHeader>

                <CardContent>
                    <form onSubmit={handleSubmit} className="space-y-6">
                        <div className="flex justify-between gap-4">
                            {otp.map((value, idx) => (
                                <Input
                                    key={idx}
                                    type="number"
                                    inputMode="numeric"   // ensures numeric keyboard on mobile
                                    pattern="\d*"         // only digits allowed
                                    maxLength={1}
                                    value={value}
                                    onChange={(e) => handleChange(e, idx)}
                                    onKeyDown={(e) => handleKeyDown(e, idx)}
                                    ref={(el) => {
                                        if (el) inputsRef.current[idx] = el
                                    }}
                                    className="w-14 h-14 text-center text-2xl font-semibold focus:ring-1 focus:ring-primary focus:border-primary no-spinner"
                                    autoFocus={idx === 0}
                                    required
                                />
                            ))}
                        </div>

                        <Button type="submit" className="w-full py-3 font-semibold">
                            Verify
                        </Button>
                    </form>

                    <div className="flex justify-center mt-4 text-sm text-muted-foreground">
                        <Button
                            variant="link"
                            className="px-0 font-normal hover:text-primary"
                            onClick={() => router.push("login")}
                        >
                            Back to Login
                        </Button>
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
