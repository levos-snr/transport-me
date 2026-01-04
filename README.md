# Kitui Travellers Online Booking Management System

A modern, full-featured online booking system for matatu (public transport) services built with Next.js, React, Convex, and Clerk.

## Features

### User Features
- **Public Route Viewing**: Browse available routes with filtering by origin, destination, vehicle type, amenities, and price range
- **Route Details**: View detailed route information including stops, amenities, ratings, and reviews
- **Online Booking**: Complete 5-step booking flow with schedule selection, seat selection, multiple passengers, promo codes, and payment
- **Unique Booking Codes**: Generate and receive unique booking codes with QR codes for payment verification
- **PDF Tickets**: Download and print booking tickets as PDF
- **User Dashboard**: View booking history, active bookings, payment history, and manage profile
- **Real-time Seat Availability**: Live updates on seat availability to prevent overbooking
- **Reviews & Ratings**: Rate and review completed trips
- **Notifications**: Email, SMS, and in-app notifications for bookings, payments, and reminders
- **Promotions**: Apply promo codes for discounts
- **Trip Reminders**: Automatic reminders 24 hours before departure

### Staff Features
- **Booking Management**: View, search, update, and cancel bookings with advanced filters
- **Route Management**: Add, edit, activate/deactivate routes with bulk operations
- **Schedule Management**: Create and manage schedules, assign vehicles and drivers
- **Vehicle Management**: Add, edit, and track vehicles with maintenance schedules
- **Customer Service**: Handle inquiries, refunds, and complaints
- **Reports**: Generate booking, revenue, and performance reports
- **Dashboard**: Overview statistics, revenue tracking, and quick actions

### Admin Features
- **System Overview**: Comprehensive statistics and analytics with charts
- **Staff Management**: Create staff accounts via invitations, assign roles, manage permissions
- **System Settings**: Configure system-wide settings, booking policies, payment gateways
- **Analytics & Reports**: Revenue analytics, booking trends, route performance, user statistics
- **Financial Management**: Revenue reports, expense tracking, profit/loss statements, refund management
- **Marketing & Promotions**: Create and manage promo codes, track effectiveness, loyalty programs
- **Audit Logs**: Track all system activities and changes
- **Backup & Recovery**: Data backup management and disaster recovery

### Technical Features
- **Authentication**: Clerk-based authentication with role-based access control
- **Real-time Updates**: Convex subscriptions for live data updates
- **Internationalization**: Support for English and Swahili
- **Security**: Input validation, audit logging, rate limiting
- **Payment Integration**: M-Pesa STK Push, card payments, and mobile wallets with detailed payment tracking
- **PDF Generation**: Download booking tickets as PDF
- **QR Codes**: Generate QR codes for booking verification
- **Email & SMS**: Automated notifications via email and SMS
- **Analytics**: Charts and visualizations for revenue, bookings, and trends
- **Reviews & Ratings**: Complete review system with verified bookings
- **Promotions**: Discount code system with usage tracking
- **Vehicle Management**: Track vehicles, maintenance, and assignments
- **Responsive Design**: Works on desktop, tablet, and mobile devices
- **Internationalization**: English and Swahili support

## Tech Stack

- **Framework**: Next.js 16.1.1 (App Router)
- **UI Library**: React 19.2.3
- **Database**: Convex
- **Authentication**: Clerk
- **Styling**: Tailwind CSS
- **Form Management**: React Hook Form + Zod
- **Icons**: Lucide React
- **Data Fetching**: TanStack React Query
- **PDF Generation**: jsPDF
- **Charts**: Recharts
- **Date Handling**: date-fns + date-fns-tz

## Getting Started

### Prerequisites

- Node.js 18+ and pnpm
- Clerk account (for authentication)
- Convex account (for database)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd transport
```

2. Install dependencies:
```bash
pnpm install
```

3. Set up environment variables:
Create a `.env.local` file in the root directory:
```env
# Clerk Authentication
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=your_clerk_publishable_key
CLERK_SECRET_KEY=your_clerk_secret_key

# Convex Database
NEXT_PUBLIC_CONVEX_URL=your_convex_url
CONVEX_DEPLOY_KEY=your_convex_deploy_key

# Clerk Webhook (for user sync)
CLERK_WEBHOOK_SECRET=your_webhook_secret
```

4. Initialize Convex:
```bash
npx convex dev
```
This will create a Convex project and deploy the schema and functions.

5. Set up Clerk Webhook:
- Go to your Clerk Dashboard
- Navigate to Webhooks
- Add endpoint: `https://your-domain.com/api/webhooks/clerk`
- Subscribe to `user.created` and `user.updated` events
- Copy the webhook secret to `.env.local`

6. Run the development server:
```bash
pnpm dev
```

7. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Project Structure

```
transport/
├── app/                    # Next.js App Router
│   ├── (auth)/            # Authentication routes
│   ├── (public)/          # Public routes (routes, booking)
│   ├── (dashboard)/       # Protected routes (user, staff, admin)
│   └── api/               # API routes (webhooks)
├── components/            # React components
│   ├── ui/               # Reusable UI components
│   ├── booking/          # Booking-specific components
│   ├── routes/           # Route display components
│   └── dashboard/        # Dashboard components
├── convex/               # Convex backend
│   ├── schema.ts         # Database schema
│   ├── routes.ts         # Route management
│   ├── bookings.ts      # Booking management
│   ├── users.ts         # User management
│   ├── payments.ts      # Payment processing
│   └── audit.ts         # Audit logging
├── lib/                  # Utilities
│   ├── convex.ts        # Convex client
│   ├── clerk.ts         # Clerk utilities
│   ├── utils.ts         # General utilities
│   ├── validations.ts   # Zod schemas
│   ├── i18n.ts          # Internationalization
│   └── security.ts      # Security utilities
└── types/               # TypeScript types
```

## Database Schema

The system uses Convex with the following main tables:

- **routes**: Matatu routes with origin, destination, fare, amenities, vehicle type, ratings, images
- **vehicles**: Vehicle information, maintenance schedules, status tracking
- **schedules**: Route schedules with departure times, seat availability, vehicle/driver assignment, status tracking
- **bookings**: User bookings with passenger details, booking codes, multiple passengers, promo codes, ratings
- **payments**: Detailed payment records with transaction IDs, M-Pesa receipts, refund tracking
- **notifications**: In-app notifications for users
- **reviews**: User reviews and ratings for routes, drivers, and vehicles
- **promotions**: Discount codes and promotional campaigns
- **systemSettings**: System-wide configuration settings
- **users**: Extended user profiles linked to Clerk
- **auditLogs**: System audit trail for security and compliance

## Authentication & Authorization

The system uses Clerk for authentication with three role levels:

- **User**: Can view routes, book tickets, view own bookings
- **Staff**: Can manage bookings and routes
- **Admin**: Full system access including staff management

Roles are stored in Convex and synced via Clerk webhooks.

## Payment Integration

The payment system is structured to support:
- M-Pesa (Kenyan mobile money)
- Credit/Debit Cards
- Mobile Wallets

Payment functions are in `convex/payments.ts`. Integrate with your preferred payment gateway by updating the `initiatePayment` and `verifyPayment` functions.

## Internationalization

The system supports English and Swahili. Use the `LanguageSwitcher` component or the `t()` function from `lib/i18n.ts` for translations.

## Security Features

- Input validation with Zod schemas
- Rate limiting utilities
- Audit logging for sensitive operations
- HTTPS enforcement (production)
- XSS protection (React auto-escaping)
- SQL injection prevention (Convex handles this)

## Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Import project in Vercel
3. Add environment variables
4. Deploy

### Convex Deployment

```bash
npx convex deploy
```

### Clerk Setup

1. Configure allowed origins in Clerk Dashboard
2. Set up webhook endpoint
3. Configure authentication methods

## Development

### Running Tests

```bash
pnpm test
```

### Building for Production

```bash
pnpm build
pnpm start
```

### Linting

```bash
pnpm lint
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Submit a pull request

## License

This project is part of an academic project for KCA University.

## Support

For issues and questions, please contact the development team.

## Acknowledgments

- Built for Kitui Travellers Sacco
- Academic project supervised by Ernest Madara
- Student: Purity Nzale (Reg No: 22/04308)
