"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ReactNode } from "react";

interface ModernCardProps {
  title?: string;
  description?: string;
  children: ReactNode;
  className?: string;
  headerPattern?: "purple" | "blue" | "green" | "orange" | "red" | "none";
  action?: ReactNode;
}

const headerPatterns = {
  purple: "bg-gradient-to-br from-purple-400 via-purple-500 to-purple-600",
  blue: "bg-gradient-to-br from-blue-400 via-blue-500 to-blue-600",
  green: "bg-gradient-to-br from-green-400 via-green-500 to-green-600",
  orange: "bg-gradient-to-br from-orange-400 via-orange-500 to-orange-600",
  red: "bg-gradient-to-br from-red-400 via-red-500 to-red-600",
  none: "",
};

const patternSvg = "data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E";

export function ModernCard({
  title,
  description,
  children,
  className,
  headerPattern = "purple",
  action,
}: ModernCardProps) {
  return (
    <Card className={cn("overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300", className)}>
      {headerPattern !== "none" && (
        <div
          className={cn(
            "h-24 relative",
            headerPatterns[headerPattern]
          )}
        >
          <div
            className="absolute inset-0 opacity-20"
            style={{
              backgroundImage: `url("${patternSvg}")`,
              backgroundSize: "60px 60px",
            }}
          />
          {(title || action) && (
            <div className="relative h-full flex items-center justify-between px-6">
              {title && (
                <div>
                  <h3 className="text-lg font-bold text-white">{title}</h3>
                  {description && (
                    <p className="text-sm text-white/80 mt-1">{description}</p>
                  )}
                </div>
              )}
              {action && <div className="text-white">{action}</div>}
            </div>
          )}
        </div>
      )}
      
      {headerPattern === "none" && (title || description) && (
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              {title && <CardTitle>{title}</CardTitle>}
              {description && <CardDescription>{description}</CardDescription>}
            </div>
            {action && <div>{action}</div>}
          </div>
        </CardHeader>
      )}
      
      <CardContent className={cn(headerPattern !== "none" && !title ? "pt-6" : "")}>
        {children}
      </CardContent>
    </Card>
  );
}

