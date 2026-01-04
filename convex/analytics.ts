import { v } from "convex/values";
import { query } from "./_generated/server";

// Revenue analytics
export const getRevenue = query({
  args: {
    startDate: v.string(),
    endDate: v.string(),
    groupBy: v.optional(v.union(v.literal("day"), v.literal("week"), v.literal("month"))),
  },
  handler: async (ctx, args) => {
    // Get all bookings and filter by date range
    const allBookings = await ctx.db.query("bookings").collect();
    
    const bookings = allBookings.filter((b) => {
      const bookingDate = b.travelDate;
      return bookingDate >= args.startDate && bookingDate <= args.endDate;
    });
    
    const paidBookings = bookings.filter((b) => b.paymentStatus === "paid");
    
    const totalRevenue = paidBookings.reduce((sum, b) => sum + b.amount, 0);
    const totalBookings = paidBookings.length;
    const averageBookingValue = totalBookings > 0 ? totalRevenue / totalBookings : 0;
    
    return {
      totalRevenue,
      totalBookings,
      averageBookingValue,
      bookings: paidBookings,
    };
  },
});

// Route performance
export const getRoutePerformance = query({
  args: {
    startDate: v.optional(v.string()),
    endDate: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const routes = await ctx.db.query("routes").collect();
    const bookings = await ctx.db.query("bookings").collect();
    
    const routeStats = routes.map((route) => {
      const routeBookings = bookings.filter(
        (b) => b.routeId === route._id && b.paymentStatus === "paid"
      );
      
      const revenue = routeBookings.reduce((sum, b) => sum + b.amount, 0);
      const bookingCount = routeBookings.length;
      
      return {
        routeId: route._id,
        route: `${route.origin} → ${route.destination}`,
        revenue,
        bookingCount,
        averageRating: route.averageRating || 0,
      };
    });
    
    return routeStats.sort((a, b) => b.revenue - a.revenue);
  },
});

// Booking trends
export const getBookingTrends = query({
  args: {
    days: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const days = args.days || 30;
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const bookings = await ctx.db
      .query("bookings")
      .collect()
      .then((b) => 
        b.filter((booking) => {
          const bookingDate = new Date(booking.createdAt);
          return bookingDate >= startDate && bookingDate <= endDate;
        })
      );
    
    // Group by day
    const dailyStats: Record<string, { count: number; revenue: number }> = {};
    
    bookings.forEach((booking) => {
      const date = new Date(booking.createdAt).toISOString().split("T")[0];
      if (!dailyStats[date]) {
        dailyStats[date] = { count: 0, revenue: 0 };
      }
      dailyStats[date].count++;
      if (booking.paymentStatus === "paid") {
        dailyStats[date].revenue += booking.amount;
      }
    });
    
    return Object.entries(dailyStats).map(([date, stats]) => ({
      date,
      ...stats,
    }));
  },
});

// Payment method distribution
export const getPaymentMethodDistribution = query({
  args: {},
  handler: async (ctx) => {
    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_payment_status", (q) => q.eq("paymentStatus", "paid"))
      .collect();
    
    const distribution: Record<string, { count: number; revenue: number }> = {};
    
    bookings.forEach((booking) => {
      const method = booking.paymentMethod || "unknown";
      if (!distribution[method]) {
        distribution[method] = { count: 0, revenue: 0 };
      }
      distribution[method].count++;
      distribution[method].revenue += booking.amount;
    });
    
    return Object.entries(distribution).map(([method, stats]) => ({
      method,
      ...stats,
    }));
  },
});

// User statistics
export const getUserStats = query({
  args: {},
  handler: async (ctx) => {
    const users = await ctx.db.query("users").collect();
    const bookings = await ctx.db.query("bookings").collect();
    
    const userStats = users.map((user) => {
      const userBookings = bookings.filter((b) => b.userId === user.clerkUserId);
      const totalSpent = userBookings
        .filter((b) => b.paymentStatus === "paid")
        .reduce((sum, b) => sum + b.amount, 0);
      
      return {
        userId: user._id,
        name: user.fullName,
        bookingCount: userBookings.length,
        totalSpent,
      };
    });
    
    return {
      totalUsers: users.length,
      totalBookings: bookings.length,
      averageBookingsPerUser: bookings.length / users.length,
      topUsers: userStats.sort((a, b) => b.totalSpent - a.totalSpent).slice(0, 10),
    };
  },
});

