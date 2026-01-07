"use client";

import { Card, CardContent } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

interface EnhancedStatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon?: LucideIcon;
  trend?: string;
  gradient?: string;
  iconBg?: string;
  pattern?: "dots" | "grid" | "waves" | "none";
}

const patterns = {
  dots: "data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E",
  grid: "data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Cpath d='M0 38.59l2.83-2.83 1.41 1.41L1.41 40H0v-1.41zM0 1.4l2.83 2.83 1.41-1.41L1.41 0H0v1.41zM38.59 40l-2.83-2.83 1.41-1.41L40 38.59V40h-1.41zM40 1.41l-2.83 2.83-1.41-1.41L38.59 0H40v1.41zM20 18.6l2.83-2.83 1.41 1.41L21.41 20l2.83 2.83-1.41 1.41L20 21.41l-2.83 2.83-1.41-1.41L18.59 20l-2.83-2.83 1.41-1.41L20 18.59z'/%3E%3C/g%3E%3C/svg%3E",
  waves: "data:image/svg+xml,%3Csvg width='100' height='20' viewBox='0 0 100 20' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M21.184 20c.357-.13.72-.264 1.088-.402l1.768-.661C33.64 15.347 39.647 14 50 14c10.271 0 15.362 1.222 24.629 4.928.955.383 1.869.74 2.75 1.072h6.225c-2.607-.933-5.33-1.874-8.25-2.841C62.9 13.58 57.717 13 50 13c-10.271 0-15.362 1.222-24.629 4.928-.955.383-1.869.74-2.75 1.072H11.184c-1.537-.549-2.921-1.08-4.184-1.597v6.404zm60 18c-1.219-.88-2.432-1.731-3.584-2.587 0 0-1.395-1.261-2.826-2.587h3.923c.669.302 1.293.585 1.846.832 2.391.89 3.699 1.742 4.641 2.587.232.21.432.405.598.587zm-56.182-2.587C27.385 31.972 21.184 30.641 11.184 30c-5.523-.461-9.139 1.07-11.184 4v9.404c3.56.893 6.703 1.742 9.25 2.841 6.123 2.11 11.1 3.755 18.75 3.755 7.717 0 12.9-.58 25.371-2.928 9.27-3.706 14.358-4.928 24.629-4.928 10.353 0 16.36 1.347 24.142 3.937l1.768.661c.367.138.73.272 1.088.402v-9.404c-2.045-2.93-5.66-4.461-11.184-4-10 1.293-16.201 2.624-24.182 4.587z' fill='%23ffffff' fill-opacity='0.1'/%3E%3C/svg%3E",
  none: "",
};

export function EnhancedStatsCard({
  title,
  value,
  description,
  icon: Icon,
  trend,
  gradient = "from-blue-500 to-blue-600",
  iconBg = "bg-blue-500/20",
  pattern = "dots",
}: EnhancedStatsCardProps) {
  return (
    <Card className="relative overflow-hidden border-0 shadow-lg hover:shadow-xl transition-all duration-300 group">
      {/* Decorative Pattern Background */}
      {pattern !== "none" && (
        <div
          className="absolute inset-0 opacity-30"
          style={{
            backgroundImage: `url("${patterns[pattern]}")`,
            backgroundSize: pattern === "waves" ? "100px 20px" : "60px 60px",
          }}
        />
      )}
      
      {/* Gradient Overlay */}
      <div className={cn(
        "absolute inset-0 bg-gradient-to-br",
        gradient,
        "opacity-90 group-hover:opacity-100 transition-opacity"
      )} />
      
      <CardContent className="relative p-6">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-white/90 mb-1">{title}</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-3xl font-bold text-white">{value}</h3>
              {trend && (
                <span className="text-xs font-medium text-white/80 bg-white/20 px-2 py-1 rounded-full">
                  {trend}
                </span>
              )}
            </div>
            {description && (
              <p className="text-xs text-white/70 mt-2">{description}</p>
            )}
          </div>
          
          {Icon && (
            <div className={cn(
              "p-3 rounded-xl",
              iconBg,
              "backdrop-blur-sm bg-white/20"
            )}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

