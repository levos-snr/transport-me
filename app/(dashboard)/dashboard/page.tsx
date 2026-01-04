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

  const activeBookings = bookings?.filter(
    (b) => b.status === "confirmed" || b.status === "pending"
  ) || [];
  
  const pastBookings = bookings?.filter(
    (b) => b.status === "completed" || b.status === "cancelled"
  ) || [];

  const totalSpent = bookings?.reduce((sum, b) => 
    sum + (b.paymentStatus === "paid" ? b.amount : 0), 0
  ) || 0;

  const upcomingBookings = activeBookings.filter(b => {
    const travelDate = new Date(b.travelDate);
    return travelDate >= new Date();
  });

  const stats = [
    {
      title: "Total Bookings",
      value: bookings?.length || 0,
      icon: Calendar,
      description: "All time bookings",
      trend: "+12%",
      color: "text-blue-600 dark:text-blue-400",
    },
    {
      title: "Upcoming Trips",
      value: upcomingBookings.length,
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
      title: "Available Routes",
      value: routes?.length || 0,
      icon: RouteIcon,
      description: "Active routes",
      trend: "+2",
      color: "text-orange-600 dark:text-orange-400",
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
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
                  Browse Routes
                </Button>
              </Link>
              <Link href="/dashboard/bookings">
                <Button variant="outline" className="w-full justify-start">
                  <Calendar className="h-4 w-4 mr-2" />
                  View All Bookings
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

        {/* Active Bookings */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">Upcoming Trips</h2>
            <Link href="/dashboard/bookings">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
          {activeBookings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <Calendar className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-4">No upcoming trips</p>
                <Link href="/routes">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    Book Your First Trip
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2">
              {activeBookings.slice(0, 4).map((booking) => (
                <Card key={booking._id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <CardTitle className="text-lg mb-2">
                          Booking #{booking.bookingCode}
                        </CardTitle>
                        <CardDescription>
                          {booking.passengerName} • {booking.passengerPhone}
                        </CardDescription>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                        booking.status === "confirmed"
                          ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                          : "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                      }`}>
                        {booking.status}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 mb-4">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span>Travel Date: {format(new Date(booking.travelDate), "MMM dd, yyyy")}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        <span>Seat: {booking.seatNumber}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <CreditCard className="h-4 w-4 text-muted-foreground" />
                        <span className="font-semibold">KES {booking.amount.toLocaleString()}</span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleCancel(booking._id)}
                        className="flex-1"
                      >
                        Cancel
                      </Button>
                      <Link href={`/dashboard/bookings/${booking._id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full">
                          View Details
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Past Bookings */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">Booking History</h2>
            <Link href="/dashboard/bookings">
              <Button variant="ghost" size="sm">
                View All
                <ArrowRight className="h-4 w-4 ml-2" />
              </Button>
            </Link>
          </div>
          {pastBookings.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No past bookings</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {pastBookings.slice(0, 6).map((booking) => (
                <Card key={booking._id} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-base">
                          #{booking.bookingCode}
                        </CardTitle>
                        <CardDescription>
                          {format(new Date(booking.travelDate), "MMM dd, yyyy")}
                        </CardDescription>
                      </div>
                      {booking.status === "completed" ? (
                        <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400" />
                      ) : (
                        <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400" />
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-muted-foreground">
                        {booking.passengerName}
                      </span>
                      <span className="font-semibold">
                        KES {booking.amount.toLocaleString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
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
