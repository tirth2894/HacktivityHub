"use client";

import { Bell } from "lucide-react";
import { Button } from "../ui/button";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

type Notification = {
    id: string | number;
    text: string;
    time: string;
};

interface NotificationPopoverProps {
    notifications: Notification[];
    onClear: () => void;
}

export default function NotificationPopover({
    notifications,
    onClear,
}: NotificationPopoverProps) {
    return (
        <Popover>
            <PopoverTrigger asChild>
                <button className="relative cursor-pointer p-2.5 rounded-full bg-primary/20 border hover:bg-primary/30 transition">
                    <Bell className="h-4 w-4 text-primary" />
                    {notifications.length > 0 && (
                        <span className="absolute top-0 right-1 w-2 h-2 rounded-full bg-primary" />
                    )}
                </button>
            </PopoverTrigger>


            <PopoverContent className="w-80 p-4" align="end">
                <h3 className="text-sm font-medium mb-3">Notifications</h3>

                <div className="space-y-3 max-h-70 overflow-y-auto">
                    {notifications.length === 0 ? (
                        <p className="text-sm text-muted-foreground text-center">
                            No new notifications 🎉
                        </p>
                    ) : (
                        notifications.map((n) => (
                            <div
                                key={n.id}
                                className="p-3 rounded-lg border bg-card hover:bg-accent/30 transition"
                            >
                                <p className="text-sm">{n.text}</p>
                                <span className="text-xs text-muted-foreground">{n.time}</span>
                            </div>
                        ))
                    )}
                </div>

                {notifications.length > 0 && (
                    <Button
                        variant="outline"
                        size="sm"
                        className="w-full mt-4"
                        onClick={onClear}
                    >
                        Clear All
                    </Button>
                )}
            </PopoverContent>
        </Popover>
    );
}
