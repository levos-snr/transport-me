"use client"

import { useQuery, useMutation } from "convex/react"
import { api } from "@/convex/_generated/api"
import { useUser } from "@clerk/nextjs"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import {
  Search,
  Calendar,
  CreditCard,
  X,
  Plus,
  Clock,
  ArrowRight,
  RouteIcon,
  Sparkles,
  TrendingUp,
  Users,
} from "lucide-react"
import { useState } from "react"
import Link from "next/link"
import { EnhancedStatsCard } from "@/components/dashboard/EnhancedStatsCard"
import { ModernCard } from "@/components/dashboard/ModernCard"
import { RouteCardWithImage } from "@/components/dashboard/RouteCardWithImage"
import { NotificationBell } from "@/components/notifications/NotificationBell"
import { BookingDetailCard } from "@/components/booking/BookingDetailCard"
import { Select } from "@/components/ui/select"
import { useMemo } from "react"

function DashboardContent() {
  const { user } = useUser()
  const bookings = useQuery(api.bookings.getByUser, user ? { userId: user.id } : "skip")
  const routes = useQuery(api.routes.getAll, {})
  const cancelBooking = useMutation(api.bookings.cancel)
  const [searchCode, setSearchCode] = useState("")
  const [searchedBooking, setSearchedBooking] = useState<any>(null)
  const [statusFilter, setStatusFilter] = useState<string>("all")
  const [dateFilter, setDateFilter] = useState<string>("all")

  const searchBooking = async () => {
    if (!searchCode) return
    try {
      const booking = await fetch(`/api/bookings/${searchCode}`).then((r) => r.json())
      setSearchedBooking(booking)
    } catch (error) {
      console.error("Search error:", error)
    }
  }

  const handleCancel = async (bookingId: string) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return
    try {
      await cancelBooking({ bookingId: bookingId as any })
      alert("Booking cancelled successfully")
    } catch (error) {
      alert("Failed to cancel booking")
    }
  }

  // Filter bookings
  const filteredBookings = useMemo(() => {
    if (!bookings) return []

    let filtered = bookings

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter((b) => b.status === statusFilter)
    }

    // Date filter
    if (dateFilter === "upcoming") {
      filtered = filtered.filter((b) => {
        const travelDate = new Date(b.travelDate)
        return travelDate >= new Date() && (b.status === "confirmed" || b.status === "pending")
      })
    } else if (dateFilter === "past") {
      filtered = filtered.filter((b) => {
        const travelDate = new Date(b.travelDate)
        return travelDate < new Date() || b.status === "completed" || b.status === "cancelled"
      })
    }

    // Search filter
    if (searchCode) {
      const code = searchCode.toUpperCase()
      filtered = filtered.filter(
        (b) => b.bookingCode.includes(code) || b.passengerName.toLowerCase().includes(code.toLowerCase()),
      )
    }

    return filtered.sort((a, b) => {
      const dateA = new Date(a.travelDate).getTime()
      const dateB = new Date(b.travelDate).getTime()
      return dateB - dateA
    })
  }, [bookings, statusFilter, dateFilter, searchCode])

  const activeCalendar = bookings?.filter((b) => b.status === "confirmed" || b.status === "pending") || []
  const upcomingCalendar = activeCalendar.filter((b) => {
    const travelDate = new Date(b.travelDate)
    return travelDate >= new Date()
  })
  const totalSpent = bookings?.reduce((sum, b) => sum + (b.paymentStatus === "paid" ? b.amount : 0), 0) || 0

  const stats = [
    {
      title: "Total Calendar",
      value: bookings?.length || 0,
      icon: Calendar,
      description: "All time bookings",
      trend: "+12%",
    },
    {
      title: "Upcoming Trips",
      value: upcomingCalendar.length,
      icon: Clock,
      description: "Confirmed trips",
      trend: "+5%",
    },
    {
      title: "Total Spent",
      value: `KES ${totalSpent.toLocaleString()}`,
      icon: CreditCard,
      description: "Lifetime spending",
      trend: "+8%",
    },
    {
      title: "Available Route",
      value: routes?.length || 0,
      icon: RouteIcon,
      description: "Active routes",
      trend: "+2",
    },
  ]

  return (
    <div className="bg-gradient-to-b from-background via-background to-accent/5 min-h-screen w-full">
      {/* Hero Section with Floating Elements */}
      <div className="relative overflow-hidden pt-4 sm:pt-8 lg:pt-12">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-40 -right-40 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse"></div>
          <div
            className="absolute top-20 -left-32 w-64 h-64 bg-accent/5 rounded-full blur-3xl animate-pulse"
            style={{ animationDelay: "2s" }}
          ></div>
        </div>

        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6 lg:py-8 max-w-7xl 2xl:max-w-[1920px] 2xl:mx-auto relative z-10">
          {/* Premium Header */}
          <div className="mb-8 sm:mb-12 lg:mb-16">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-6 sm:gap-8">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-3 sm:mb-4">
                  <div className="p-2 bg-primary/20 rounded-lg">
                    <Sparkles className="h-4 w-4 sm:h-5 sm:w-5 text-primary" />
                  </div>
                  <span className="text-xs sm:text-sm font-semibold text-primary uppercase tracking-wider">
                    Welcome back
                  </span>
                </div>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent mb-2 sm:mb-3 leading-tight">
                  {user?.firstName ? `${user.firstName}` : "Traveller"}
                </h1>
                <p className="text-base sm:text-lg text-muted-foreground max-w-2xl">
                  Ready for your next adventure? Explore destinations and manage your bookings seamlessly.
                </p>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <NotificationBell />
                <Link href="/routes">
                  <Button
                    size="lg"
                    className="shadow-xl hover:shadow-2xl transition-all duration-300 min-h-[48px] sm:min-h-[52px]"
                  >
                    <Plus className="h-5 w-5 mr-2" />
                    <span className="hidden sm:inline">Book New Trip</span>
                    <span className="sm:hidden">Book Trip</span>
                  </Button>
                </Link>
              </div>
            </div>
          </div>

          {/* Stats Grid - Premium Layout */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5 lg:gap-6 mb-10 sm:mb-14 lg:mb-16">
            {stats.map((stat, idx) => (
              <EnhancedStatsCard
                key={idx}
                title={stat.title}
                value={stat.value}
                icon={stat.icon}
                description={stat.description}
                trend={stat.trend}
                gradient={
                  [
                    "from-blue-500 to-blue-600",
                    "from-green-500 to-green-600",
                    "from-purple-500 to-purple-600",
                    "from-orange-500 to-orange-600",
                  ][idx]
                }
                iconBg={["bg-blue-500/20", "bg-green-500/20", "bg-purple-500/20", "bg-orange-500/20"][idx]}
                pattern="dots"
              />
            ))}
          </div>

          {/* Two Column Layout - Quick Actions & Upcoming Trips */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 mb-10 sm:mb-14 lg:mb-16">
            {/* Quick Actions - Left Column */}
            <div className="lg:col-span-1 space-y-5">
              {/* Lookup Booking */}
              <ModernCard
                title="Search Booking"
                description="Find your booking instantly"
                headerPattern="blue"
                className="min-h-[280px] flex flex-col"
              >
                <div className="flex-1 flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <Input
                        placeholder="Booking code..."
                        value={searchCode}
                        onChange={(e) => setSearchCode(e.target.value.toUpperCase())}
                        onKeyPress={(e) => e.key === "Enter" && searchBooking()}
                        className="flex-1"
                      />
                      <Button onClick={searchBooking} size="icon">
                        <Search className="h-4 w-4" />
                      </Button>
                    </div>
                    {searchedBooking && (
                      <div className="p-3 bg-muted/60 rounded-lg border border-border/50 backdrop-blur-sm">
                        <p className="font-semibold text-sm mb-2">{searchedBooking.bookingCode}</p>
                        <div className="flex justify-between items-center text-xs text-muted-foreground">
                          <span className="capitalize">{searchedBooking.status}</span>
                          <button onClick={() => setSearchedBooking(null)}>
                            <X className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </ModernCard>

              {/* Quick Links */}
              <ModernCard
                title="Quick Access"
                description="Navigate faster"
                headerPattern="green"
                className="min-h-[220px] flex flex-col"
              >
                <div className="space-y-2 flex-1 flex flex-col justify-center">
                  <Link href="/routes">
                    <Button variant="outline" className="w-full justify-between bg-transparent hover:bg-muted/50 group">
                      <span className="flex items-center gap-2">
                        <RouteIcon className="h-4 w-4" />
                        Browse Routes
                      </span>
                      <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Button>
                  </Link>
                  <Link href="/dashboard/bookings">
                    <Button variant="outline" className="w-full justify-between bg-transparent hover:bg-muted/50 group">
                      <span className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        My Bookings
                      </span>
                      <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Button>
                  </Link>
                  <Link href="/dashboard/profile">
                    <Button variant="outline" className="w-full justify-between bg-transparent hover:bg-muted/50 group">
                      <span className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        Profile
                      </span>
                      <ArrowRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </Button>
                  </Link>
                </div>
              </ModernCard>
            </div>

            {/* Upcoming Trips - Right Column (Larger) */}
            <div className="lg:col-span-2">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold flex items-center gap-2">
                    <TrendingUp className="h-6 w-6 text-primary" />
                    Your Upcoming Trips
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">{upcomingCalendar.length} trips planned</p>
                </div>
                <Link href="/dashboard/bookings">
                  <Button variant="ghost" size="sm" className="gap-2">
                    View All
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>

              {upcomingCalendar.length === 0 ? (
                <ModernCard
                  headerPattern="none"
                  className="border-2 border-dashed min-h-[300px] flex items-center justify-center"
                >
                  <div className="text-center py-8 px-4">
                    <div className="relative inline-block mb-4">
                      <div className="absolute inset-0 bg-primary/20 rounded-full blur-xl"></div>
                      <Calendar className="h-16 w-16 mx-auto text-primary relative z-10" />
                    </div>
                    <h3 className="text-xl font-semibold mb-2">No upcoming trips</h3>
                    <p className="text-muted-foreground mb-6">Start planning your next adventure</p>
                    <Link href="/routes">
                      <Button className="gap-2">
                        <Plus className="h-4 w-4" />
                        Book Now
                      </Button>
                    </Link>
                  </div>
                </ModernCard>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {upcomingCalendar.slice(0, 4).map((booking) => {
                    const route = routes?.find((r) => r._id === booking.routeId)
                    return (
                      <div key={booking._id} className="h-full">
                        <BookingDetailCard
                          booking={booking}
                          route={route}
                          showActions={true}
                          onCancel={() => handleCancel(booking._id)}
                        />
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Filter Section */}
          <ModernCard title="Filter & Search" headerPattern="purple" className="mb-10 sm:mb-14 lg:mb-16">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-semibold mb-2">Search</label>
                <Input
                  placeholder="Booking code or name..."
                  value={searchCode}
                  onChange={(e) => setSearchCode(e.target.value)}
                  className="w-full"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Status</label>
                <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                  <option value="all">All Status</option>
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="completed">Completed</option>
                </Select>
              </div>
              <div>
                <label className="block text-sm font-semibold mb-2">Date</label>
                <Select value={dateFilter} onChange={(e) => setDateFilter(e.target.value)}>
                  <option value="all">All Dates</option>
                  <option value="upcoming">Upcoming</option>
                  <option value="past">Past</option>
                </Select>
              </div>
            </div>
          </ModernCard>

          {/* All Bookings Section */}
          <div className="mb-10 sm:mb-14 lg:mb-16">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold">
                  {dateFilter === "upcoming" ? "Upcoming" : dateFilter === "past" ? "Past" : "All"} Bookings
                </h2>
                <p className="text-sm text-muted-foreground mt-1">{filteredBookings.length} bookings found</p>
              </div>
            </div>

            {filteredBookings.length === 0 ? (
              <ModernCard headerPattern="none" className="border-2 border-dashed py-16">
                <div className="text-center">
                  <Calendar className="h-16 w-16 mx-auto text-muted-foreground/40 mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No bookings found</h3>
                  <p className="text-muted-foreground mb-6">Try adjusting your filters</p>
                </div>
              </ModernCard>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 lg:gap-6">
                {filteredBookings.map((booking) => {
                  const route = routes?.find((r) => r._id === booking.routeId)
                  return (
                    <div key={booking._id} className="h-full">
                      <BookingDetailCard
                        booking={booking}
                        route={route}
                        showActions={true}
                        onCancel={() => handleCancel(booking._id)}
                      />
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Popular Routes Section */}
          {routes && routes.length > 0 && (
            <div className="mb-6 sm:mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl sm:text-3xl font-bold">Popular Routes</h2>
                  <p className="text-sm text-muted-foreground mt-1">Explore trending destinations</p>
                </div>
                <Link href="/routes">
                  <Button variant="ghost" size="sm" className="gap-2">
                    View All
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-4 sm:gap-5 lg:gap-6">
                {routes.slice(0, 6).map((route, index) => (
                  <Link key={route._id} href={`/routes/${route._id}`} className="h-full">
                    <div className="h-full">
                      <RouteCardWithImage
                        origin={route.origin}
                        destination={route.destination}
                        distance={route.distance}
                        duration={route.duration}
                        fare={route.fare}
                        gradient={
                          [
                            "from-blue-500 via-blue-600 to-indigo-600",
                            "from-purple-500 via-purple-600 to-pink-600",
                            "from-green-500 via-green-600 to-emerald-600",
                            "from-orange-500 via-orange-600 to-red-600",
                            "from-teal-500 via-teal-600 to-cyan-600",
                            "from-pink-500 via-pink-600 to-rose-600",
                          ][index % 6]
                        }
                        className="h-full"
                      />
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default function DashboardPage() {
  return <DashboardContent />
}
