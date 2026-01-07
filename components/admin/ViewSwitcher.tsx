"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Shield, Users, User, Check } from "lucide-react";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type ViewMode = "admin" | "staff" | "user";

const VIEW_STORAGE_KEY = "admin_view_mode";

export function ViewSwitcher() {
  const [viewMode, setViewMode] = useState<ViewMode>("admin");
  const router = useRouter();
  const pathname = usePathname();

  // Load view mode from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(VIEW_STORAGE_KEY) as ViewMode;
    if (saved && ["admin", "staff", "user"].includes(saved)) {
      setViewMode(saved);
    }
  }, []);

  // Save view mode to localStorage
  const handleViewChange = (mode: ViewMode) => {
    setViewMode(mode);
    localStorage.setItem(VIEW_STORAGE_KEY, mode);

    // Redirect to appropriate dashboard based on view mode
    if (mode === "user") {
      router.push("/dashboard");
    } else if (mode === "staff") {
      router.push("/staff");
    } else {
      router.push("/admin");
    }
  };

  const getViewLabel = () => {
    switch (viewMode) {
      case "user":
        return "User View";
      case "staff":
        return "Staff View";
      default:
        return "Admin View";
    }
  };

  const getViewIcon = () => {
    switch (viewMode) {
      case "user":
        return <User className="h-4 w-4" />;
      case "staff":
        return <Users className="h-4 w-4" />;
      default:
        return <Shield className="h-4 w-4" />;
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" size="sm" className="gap-2">
          {getViewIcon()}
          <span className="hidden sm:inline">{getViewLabel()}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48">
        <DropdownMenuLabel>Switch View</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={() => handleViewChange("admin")}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            <span>Admin View</span>
          </div>
          {viewMode === "admin" && <Check className="h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleViewChange("staff")}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            <span>Staff View</span>
          </div>
          {viewMode === "staff" && <Check className="h-4 w-4" />}
        </DropdownMenuItem>
        <DropdownMenuItem
          onClick={() => handleViewChange("user")}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-2">
            <User className="h-4 w-4" />
            <span>User View</span>
          </div>
          {viewMode === "user" && <Check className="h-4 w-4" />}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// Hook to get current view mode
export function useViewMode(): ViewMode {
  const [viewMode, setViewMode] = useState<ViewMode>("admin");

  useEffect(() => {
    const saved = localStorage.getItem(VIEW_STORAGE_KEY) as ViewMode;
    if (saved && ["admin", "staff", "user"].includes(saved)) {
      setViewMode(saved);
    }
  }, []);

  return viewMode;
}

