// Application constants

export const APP_NAME = "Kitui Travellers";
export const APP_DESCRIPTION = "Online Booking Management System";

// Booking constants
export const MAX_SEATS_PER_BOOKING = 10;
export const MIN_BOOKING_HOURS_BEFORE_DEPARTURE = 2;
export const PAYMENT_TIMEOUT_MINUTES = 15;

// Cancellation policy
export const CANCELLATION_POLICY = {
  FULL_REFUND_HOURS: 24,
  PARTIAL_REFUND_HOURS: 12,
  NO_REFUND_HOURS: 2,
  PARTIAL_REFUND_PERCENTAGE: 50,
};

// Payment methods
export const PAYMENT_METHODS = {
  MPESA: "mpesa",
  CARD: "card",
  CASH: "cash",
  MOBILE_WALLET: "mobile_wallet",
} as const;

// Booking statuses
export const BOOKING_STATUS = {
  PENDING: "pending",
  CONFIRMED: "confirmed",
  CANCELLED: "cancelled",
  COMPLETED: "completed",
} as const;

// Payment statuses
export const PAYMENT_STATUS = {
  PENDING: "pending",
  PAID: "paid",
  FAILED: "failed",
  REFUNDED: "refunded",
} as const;

// Vehicle types
export const VEHICLE_TYPES = {
  MATATU: "matatu",
  BUS: "bus",
  VAN: "van",
} as const;

// Notification types
export const NOTIFICATION_TYPES = {
  BOOKING: "booking",
  PAYMENT: "payment",
  CANCELLATION: "cancellation",
  REMINDER: "reminder",
  SYSTEM: "system",
} as const;

// User roles
export const USER_ROLES = {
  USER: "user",
  STAFF: "staff",
  ADMIN: "admin",
} as const;

// Route filters
export const DEPARTURE_TIME_SLOTS = {
  MORNING: { start: "06:00", end: "11:59", label: "Morning" },
  AFTERNOON: { start: "12:00", end: "17:59", label: "Afternoon" },
  EVENING: { start: "18:00", end: "21:59", label: "Evening" },
  NIGHT: { start: "22:00", end: "05:59", label: "Night" },
} as const;

// Amenities
export const AMENITIES = [
  "AC",
  "WiFi",
  "USB Ports",
  "Entertainment",
  "Reclining Seats",
  "Snacks",
  "Water",
  "Toilet",
] as const;

// Currency
export const CURRENCY = "KES";
export const CURRENCY_SYMBOL = "KES";

// Date formats
export const DATE_FORMATS = {
  DISPLAY: "MMM dd, yyyy",
  INPUT: "yyyy-MM-dd",
  TIME: "HH:mm",
  DATETIME: "MMM dd, yyyy HH:mm",
} as const;

// Pagination
export const ITEMS_PER_PAGE = 20;
export const ITEMS_PER_PAGE_OPTIONS = [10, 20, 50, 100] as const;

// File upload limits
export const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
export const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

// Contact information
export const CONTACT_INFO = {
  PHONE: "+254 700 000 000",
  EMAIL: "info@kituitravellers.co.ke",
  ADDRESS: "Kitui, Kenya",
  BUSINESS_HOURS: "Mon-Sun: 6:00 AM - 10:00 PM",
} as const;

// Social media (if applicable)
export const SOCIAL_MEDIA = {
  FACEBOOK: "https://facebook.com/kituitravellers",
  TWITTER: "https://twitter.com/kituitravellers",
  INSTAGRAM: "https://instagram.com/kituitravellers",
} as const;

