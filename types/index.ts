export type UserRole = "user" | "staff" | "admin";

export type BookingStatus = "pending" | "confirmed" | "cancelled" | "completed";
export type PaymentStatus = "pending" | "paid" | "failed";

export interface Route {
  _id: string;
  origin: string;
  destination: string;
  distance: number;
  duration: number;
  fare: number;
  stops: string[];
  amenities: string[];
  isActive: boolean;
  createdAt: number;
  updatedAt: number;
}

export interface Schedule {
  _id: string;
  routeId: string;
  departureTime: string;
  arrivalTime: string;
  availableSeats: number;
  totalSeats: number;
  date: string;
  isActive: boolean;
}

export interface Booking {
  _id: string;
  userId: string;
  routeId: string;
  scheduleId: string;
  bookingCode: string;
  passengerName: string;
  passengerPhone: string;
  passengerEmail: string;
  seatNumber: number;
  travelDate: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  paymentMethod: string | null;
  amount: number;
  createdAt: number;
  updatedAt: number;
}

export interface User {
  _id: string;
  clerkUserId: string;
  role: UserRole;
  fullName: string;
  phone: string;
  email: string;
  createdAt: number;
}

export interface AuditLog {
  _id: string;
  userId: string;
  action: string;
  entityType: string;
  entityId: string;
  details: Record<string, unknown>;
  timestamp: number;
}

