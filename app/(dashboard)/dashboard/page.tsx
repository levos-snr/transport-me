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
import { EnhancedStatsCard } from "@/components/dashboard/EnhancedStatsCard";
import { ModernCard } from "@/components/dashboard/ModernCard";
import { RouteCardWithImage } from "@/components/dashboard/RouteCardWithImage";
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
    <div className="bg-background w-full min-h-0">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 max-w-7xl 2xl:max-w-[1920px] 2xl:mx-auto">
        {/* Page Title Section */}
        <div className="mb-4 sm:mb-6 lg:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4 sm:mb-6">
            <div className="min-w-0 flex-1">
              <h1 className="text-2xl sm:text-3xl lg:text-4xl xl:text-5xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent break-words">
                Welcome back{user?.firstName ? `, ${user.firstName}` : ""}!
              </h1>
              <p className="text-muted-foreground mt-1 sm:mt-2 text-sm sm:text-base lg:text-lg">
                Here's what's happening with your bookings today
              </p>
            </div>
            <div className="flex items-center gap-2 sm:gap-4 flex-shrink-0">
              <NotificationBell />
              <Link href="/routes">
                <Button size="default" className="shadow-lg text-sm sm:text-base min-h-[44px] sm:min-h-[48px]">
                  <Plus className="h-4 w-4 mr-2" />
                  <span className="hidden sm:inline">Book New Trip</span>
                  <span className="sm:hidden">Book</span>
                </Button>
              </Link>
            </div>
          </div>
        </div>
        {/* Stats Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:gap-6 mb-6 sm:mb-8">
          <EnhancedStatsCard
            title={stats[0].title}
            value={stats[0].value}
            icon={stats[0].icon}
            description={stats[0].description}
            trend={stats[0].trend}
            gradient="from-blue-500 to-blue-600"
            iconBg="bg-blue-500/20"
            pattern="dots"
          />
          <EnhancedStatsCard
            title={stats[1].title}
            value={stats[1].value}
            icon={stats[1].icon}
            description={stats[1].description}
            trend={stats[1].trend}
            gradient="from-green-500 to-green-600"
            iconBg="bg-green-500/20"
            pattern="grid"
          />
          <EnhancedStatsCard
            title={stats[2].title}
            value={stats[2].value}
            icon={stats[2].icon}
            description={stats[2].description}
            trend={stats[2].trend}
            gradient="from-purple-500 to-purple-600"
            iconBg="bg-purple-500/20"
            pattern="waves"
          />
          <EnhancedStatsCard
            title={stats[3].title}
            value={stats[3].value}
            icon={stats[3].icon}
            description={stats[3].description}
            trend={stats[3].trend}
            gradient="from-orange-500 to-orange-600"
            iconBg="bg-orange-500/20"
            pattern="dots"
          />
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6 sm:mb-8">
          {/* Booking Code Search */}
          <ModernCard
            title="Lookup Booking"
            description="Enter your booking code to view booking details"
            headerPattern="blue"
            action={<Search className="h-5 w-5 text-white" />}
          >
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
          </ModernCard>

          {/* Quick Links */}
          <ModernCard
            title="Quick Actions"
            description="Common tasks and shortcuts"
            headerPattern="green"
          >
            <div className="space-y-2">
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
            </div>
          </ModernCard>
        </div>

        {/* Filters */}
        <ModernCard
          title="Filter Bookings"
          headerPattern="purple"
          className="mb-4 sm:mb-6"
        >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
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
        </ModernCard>

        {/* Active Calendar */}
        <div className="mb-6 sm:mb-8">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4">
            <h2 className="text-xl sm:text-2xl lg:text-3xl font-semibold break-words">
              {dateFilter === "upcoming" ? "Upcoming Trips" : 
               dateFilter === "past" ? "Past Trips" : 
               "All Bookings"} <span className="text-base sm:text-lg lg:text-xl text-muted-foreground">({filteredBookings.length})</span>
            </h2>
            <Link href="/dashboard/bookings">
              <Button variant="ghost" size="sm" className="min-h-[44px] self-start sm:self-auto">
                View All
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
          {filteredBookings.length === 0 ? (
            <ModernCard
              headerPattern="none"
              className="border-2 border-dashed"
            >
              <div className="py-8 sm:py-12 text-center px-4">
                <div className="relative inline-block mb-4">
                  <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl"></div>
                  <Calendar className="h-16 w-16 mx-auto text-primary relative z-10" />
                </div>
                <h3 className="text-xl font-semibold mb-2">No bookings found</h3>
                <p className="text-muted-foreground mb-6">Start your journey by booking your first trip</p>
                <Link href="/routes">
                  <Button size="lg" className="shadow-lg">
                    <Plus className="h-4 w-4 mr-2" />
                    Book Your First Trip
                  </Button>
                </Link>
              </div>
            </ModernCard>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-6">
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

        {/* Popular Routes Section */}
        {routes && routes.length > 0 && (
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4">
              <h2 className="text-xl sm:text-2xl lg:text-3xl font-semibold">Popular Routes</h2>
              <Link href="/routes">
                <Button variant="ghost" size="sm" className="min-h-[44px] self-start sm:self-auto">
                  View All Routes
                  <ArrowRight className="h-4 w-4 ml-2" />
                </Button>
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4 lg:gap-6">
              {routes.slice(0, 6).map((route, index) => (
                <Link key={route._id} href={`/routes/${route._id}`}>
                  <RouteCardWithImage
                    origin={route.origin}
                    destination={route.destination}
                    distance={route.distance}
                    duration={route.duration}
                    fare={route.fare}
                    gradient={[
                      "from-blue-500 via-blue-600 to-indigo-600",
                      "from-purple-500 via-purple-600 to-pink-600",
                      "from-green-500 via-green-600 to-emerald-600",
                      "from-orange-500 via-orange-600 to-red-600",
                      "from-teal-500 via-teal-600 to-cyan-600",
                      "from-pink-500 via-pink-600 to-rose-600",
                    ][index % 6]}
                  />
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  return <DashboardContent />;
}
