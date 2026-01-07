"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "@/convex/_generated/api";
import { useUser } from "@clerk/nextjs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Calendar, 
  MapPin, 
  CreditCard, 
  X, 
  Plus,
  TrendingUp,
  Clock,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  Bus,
  Route as RouteIcon,
  FileText
} from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { format } from "date-fns";
import { StatsCard } from "@/components/dashboard/StatsCard";
import { NotificationBell } from "@/components/notifications/NotificationBell";
import { BookingDetailCard } from "@/components/booking/BookingDetailCard";
import { Select } from "@/components/ui/select";
import { useMemo } from "react";

function DashboardContent() {
  const { user } = useUser();
  const bookings = useQuery(
    api.bookings.getByUser,
    user ? { userId: user.id } : "skip"
  );
  const routes = useQuery(api.routes.getAll, {});
  const cancelBooking = useMutation(api.bookings.cancel);
  const [searchCode, setSearchCode] = useState("");
  const [searchedBooking, setSearchedBooking] = useState<any>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [dateFilter, setDateFilter] = useState<string>("all");

  const searchBooking = async () => {
    if (!searchCode) return;
    try {
      const booking = await fetch(`/api/bookings/${searchCode}`).then((r) => r.json());
      setSearchedBooking(booking);
    } catch (error) {
      console.error("Search error:", error);
    }
  };

  const handleCancel = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    try {
      await cancelBooking({ bookingId: bookingId as any });
      alert("Booking cancelled successfully");
    } catch (error) {
      alert("Failed to cancel booking");
    }
  };

  // Filter bookings
  const filteredBookings = useMemo(() => {
    if (!bookings) return [];
    
    let filtered = bookings;
    
    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(b => b.status === statusFilter);
    }
    
    // Date filter
    if (dateFilter === "upcoming") {
      filtered = filtered.filter(b => {
        const travelDate = new Date(b.travelDate);
        return travelDate >= new Date() && (b.status === "confirmed" || b.status === "pending");
      });
    } else if (dateFilter === "past") {
      filtered = filtered.filter(b => {
        const travelDate = new Date(b.travelDate);
        return travelDate < new Date() || b.status === "completed" || b.status === "cancelled";
      });
    }
    
    // Search filter
    if (searchCode) {
      const code = searchCode.toUpperCase();
      filtered = filtered.filter(b => 
        b.bookingCode.includes(code) ||
        b.passengerName.toLowerCase().includes(code.toLowerCase())
      );
    }
    
    return filtered.sort((a, b) => {
      const dateA = new Date(a.travelDate).getTime();
      const dateB = new Date(b.travelDate).getTime();
      return dateB - dateA;
    });
  }, [bookings, statusFilter, dateFilter, searchCode]);

  const activeCalendar = bookings?.filter(
    (b) => b.status === "confirmed" || b.status === "pending"
  ) || [];
  
  const pastCalendar = bookings?.filter(
    (b) => b.status === "completed" || b.status === "cancelled"
  ) || [];

  const totalSpent = bookings?.reduce((sum, b) => 
    sum + (b.paymentStatus === "paid" ? b.amount : 0), 0
  ) || 0;

  const upcomingCalendar = activeCalendar.filter(b => {
    const travelDate = new Date(b.travelDate);
    return travelDate >= new Date();
  });

  const stats = [
    {
      title: "Total Calendar",
      value: bookings?.length || 0,
      icon: Calendar,
      description: "All time bookings",
      trend: "+12%",
      color: "text-blue-600 dark:text-blue-400",
    },
    {
      title: "Upcoming Trips",
      value: upcomingCalendar.length,
      icon: Clock,
      description: "Confirmed trips",
      trend: "+5%",
      color: "text-green-600 dark:text-green-400",
    },
    {
      title: "Total Spent",
      value: `KES ${totalSpent.toLocaleString()}`,
      icon: CreditCard,
      description: "Lifetime spending",
      trend: "+8%",
      color: "text-purple-600 dark:text-purple-400",
    },
    {
      title: "Available Route",
      value: routes?.length || 0,
      icon: RouteIcon,
      description: "Active routes",
      trend: "+2",
      color: "text-orange-600 dark:text-orange-400",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Page Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold">Welcome back{user?.firstName ? `, ${user.firstName}` : ""}!</h1>
              <p className="text-muted-foreground mt-1">
                Here's what's happening with your bookings today
              </p>
            </div>
            <div className="flex items-center gap-4">
              <NotificationBell />
              <Link href="/routes">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Book New Trip
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-6 py-8">
        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {stats.map((stat) => (
            <StatsCard
              key={stat.title}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              description={stat.description}
              trend={stat.trend}
            />
          ))}
        </div>

        {/* Quick Actions */}
        <div className="grid gap-6 md:grid-cols-2 mb-8">
          {/* Booking Code Search */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Lookup Booking
              </CardTitle>
              <CardDescription>
                Enter your booking code to view booking details
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2">
                <Input
                  placeholder="Enter booking code"
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value.toUpperCase())}
                  onKeyPress={(e) => e.key === "Enter" && searchBooking()}
                  className="flex-1"
                />
                <Button onClick={searchBooking}>
                  <Search className="h-4 w-4 mr-2" />
                  Search
                </Button>
              </div>
              {searchedBooking && (
                <div className="mt-4 p-4 bg-muted rounded-lg border">
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <p className="font-semibold">Booking Code: {searchedBooking.bookingCode}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Status: <span className="capitalize">{searchedBooking.status}</span>
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Amount: KES {searchedBooking.amount?.toLocaleString() || "N/A"}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setSearchedBooking(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Quick Links */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Common tasks and shortcuts</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
              <Link href="/routes">
                <Button variant="outline" className="w-full justify-start">
                  <RouteIcon className="h-4 w-4 mr-2" />
                  Browse Route
                </Button>
              </Link>
              <Link href="/dashboard/bookings">
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="h-4 w-4 mr-2" />
                  View All Calendar
                </Button>
              </Link>
              <Link href="/dashboard/profile">
                <Button variant="outline" className="w-full justify-start">
                  <MapPin className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filter Bookings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Search</label>
                <Input
                  placeholder="Booking code or name..."
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Status</label>
                <Select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="completed">Completed</option>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Date</label>
                <Select
                  value={dateFilter}
                  onChange={(e) => setDateFilter(e.target.value)}
                >
                  <option value="all">All Dates</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past</option>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Active Calendar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">
              {dateFilter === "upcoming" ? "Upcoming Trips" : 
               dateFilter === "past" ? "Past Trips" : 
               "All Bookings"} ({filteredBookings.length})
            </h2>
            <Link href="/dashboard/bookings">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
          {filteredBookings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">No bookings found</p>
                <Link href="/routes">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Book Your First Trip
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredBookings.map((booking) => {
                const route = routes?.find(r => r._id === booking.routeId);
                return (
                  <BookingDetailCard
                    key={booking._id}
                    booking={booking}
                    route={route}
                    showActions={true}
                    onCancel={() => handleCancel(booking._id)}
                  />
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return <DashboardContent />;
}
