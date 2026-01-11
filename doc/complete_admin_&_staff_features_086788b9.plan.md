---
name: Complete Admin & Staff Features
overview: Complete all missing admin and staff features, fix duplicates, remove unnecessary ConvexProviders, implement schedule CRUD with vehicle assignment, integrate Clerk staff invitations, make system settings functional, and enhance booking management with search and detail views.
todos:
  - id: schedule-crud
    content: Implement complete schedule CRUD with vehicle assignment form
    status: completed
  - id: remove-convex-duplicates
    content: Remove duplicate ConvexProvider wrappers from all pages under layouts
    status: completed
  - id: remove-nav-duplicates
    content: Remove duplicate navigation bars from pages under layouts
    status: completed
  - id: staff-invite-api
    content: Create API route for Clerk staff invitations and integrate with pages
    status: completed
  - id: system-settings-functional
    content: Connect system settings page to Convex mutations and make it functional
    status: completed
  - id: booking-enhancements
    content: Add search, detail view, and improved filtering to booking management
    status: completed
  - id: route-enhancements
    content: Add delete, status toggle, and remove duplicate nav from route management
    status: completed
  - id: vehicle-improvements
    content: Remove duplicates, add status management, improve vehicle form
    status: completed
  - id: schedule-vehicle-display
    content: Show vehicle info in schedules and validate capacity matching
    status: completed
    dependencies:
      - schedule-crud
  - id: convex-schedule-remove
    content: Add remove mutation to convex/schedules.ts for schedule deletion
    status: completed
---

# Com

plete Admin & Staff Features Implementation Plan

## Overview

This plan completes all admin and staff features, eliminates duplicates, removes unnecessary code, and makes the system production-ready.

## Issues Identified

### 1. Schedule Management - Incomplete

- **Problem**: Create/Edit/Delete buttons exist but no forms or handlers
- **Missing**: Schedule creation form, edit functionality, delete handler, vehicle assignment UI
- **Location**: `app/(dashboard)/staff/schedules/page.tsx`

### 2. Duplicate ConvexProviders

- **Problem**: Many pages wrap content in ConvexProvider even though layouts already provide it
- **Affected Files**: 
- `app/(dashboard)/staff/routes/page.tsx`
- `app/(dashboard)/staff/bookings/page.tsx`
- `app/(dashboard)/staff/routes/vehicles/page.tsx`
- `app/(dashboard)/admin/staff/page.tsx`
- `app/(dashboard)/admin/system/page.tsx`
- `app/(dashboard)/admin/analytics/page.tsx`
- `app/(dashboard)/admin/revenue/page.tsx`
- `app/(dashboard)/staff/reports/page.tsx`

### 3. Duplicate Navigation Bars

- **Problem**: Pages have their own nav bars when layouts already provide sidebar
- **Affected Files**:
- `app/(dashboard)/staff/routes/page.tsx`
- `app/(dashboard)/staff/bookings/page.tsx`
- `app/(dashboard)/admin/staff/page.tsx`
- `app/(dashboard)/admin/system/page.tsx`

### 4. Staff Invitation - Not Integrated

- **Problem**: Staff invite shows alert instead of using Clerk API
- **Location**: `app/(dashboard)/admin/staff/invite/page.tsx`, `app/(dashboard)/admin/staff/page.tsx`
- **Solution**: Create API route to handle Clerk invitations and store role metadata

### 5. System Settings - Non-functional

- **Problem**: Settings page has placeholder inputs that don't save
- **Location**: `app/(dashboard)/admin/system/page.tsx`
- **Solution**: Connect to `convex/systemSettings.ts` mutations

### 6. Schedule Create/Update - Missing Vehicle Assignment

- **Problem**: Schedule creation doesn't allow vehicle assignment
- **Location**: `convex/schedules.ts` create/update mutations
- **Solution**: Add vehicleId parameter and UI for vehicle selection

### 7. Booking Management - Limited Features

- **Problem**: Missing search, detail view, proper filtering
- **Location**: `app/(dashboard)/staff/bookings/page.tsx`
- **Solution**: Add search by booking code/name/phone, booking detail modal/page

### 8. Route Management - Duplicate Navigation

- **Problem**: Has its own nav bar
- **Location**: `app/(dashboard)/staff/routes/page.tsx`

## Implementation Tasks

### Task 1: Fix Schedule Management

**File**: `app/(dashboard)/staff/schedules/page.tsx`

- Create ScheduleForm component for create/edit
- Add vehicle selection dropdown (from available vehicles)
- Implement create handler with vehicle assignment
- Implement edit handler
- Implement delete handler with confirmation
- Show assigned vehicle in schedule list
- Add route selection dropdown

**File**: `convex/schedules.ts`

- Update `create` mutation to accept optional `vehicleId`
- Update `update` mutation to accept optional `vehicleId`
- Add `remove` mutation for deletion

### Task 2: Remove Duplicate ConvexProviders

Remove ConvexProvider wrapper from all pages that are under layouts:

- `app/(dashboard)/staff/routes/page.tsx`
- `app/(dashboard)/staff/bookings/page.tsx`
- `app/(dashboard)/staff/routes/vehicles/page.tsx`
- `app/(dashboard)/admin/staff/page.tsx`
- `app/(dashboard)/admin/system/page.tsx`
- `app/(dashboard)/admin/analytics/page.tsx`
- `app/(dashboard)/admin/revenue/page.tsx`
- `app/(dashboard)/staff/reports/page.tsx`

### Task 3: Remove Duplicate Navigation

Remove custom nav bars from pages under layouts:

- `app/(dashboard)/staff/routes/page.tsx` - Remove nav, keep header section
- `app/(dashboard)/staff/bookings/page.tsx` - Remove nav
- `app/(dashboard)/admin/staff/page.tsx` - Remove nav
- `app/(dashboard)/admin/system/page.tsx` - Remove nav

### Task 4: Implement Staff Invitation

**New File**: `app/api/admin/invite-staff/route.ts`

- Create API route that uses Clerk Admin API to send invitations
- Store role metadata in Convex when user signs up (via webhook)

**File**: `app/(dashboard)/admin/staff/invite/page.tsx`

- Connect to API route
- Show proper success/error messages
- Add loading states

**File**: `app/(dashboard)/admin/staff/page.tsx`

- Connect invite button to API route
- Remove duplicate invite form (redirect to invite page instead)

**File**: `app/api/webhooks/clerk/route.ts`

- Update to handle role assignment from invitation metadata

### Task 5: Make System Settings Functional

**File**: `app/(dashboard)/admin/system/page.tsx`

- Connect settings inputs to `api.systemSettings` queries/mutations
- Implement save functionality
- Add loading and success states
- Show current settings values

**File**: `convex/systemSettings.ts` (verify exists)

- Ensure get/set mutations exist for settings

### Task 6: Enhance Booking Management

**File**: `app/(dashboard)/staff/bookings/page.tsx`

- Add search input (booking code, passenger name, phone)
- Add booking detail modal/page
- Improve status filter UI
- Add export functionality
- Show route name instead of routeId
- Add date range filter

### Task 7: Enhance Route Management

**File**: `app/(dashboard)/staff/routes/page.tsx`

- Remove duplicate navigation
- Add delete functionality
- Add activate/deactivate toggle
- Improve form validation
- Show route status badge

**File**: `convex/routes.ts`

- Verify `remove` mutation exists (already exists)

### Task 8: Vehicle Management Improvements

**File**: `app/(dashboard)/staff/routes/vehicles/page.tsx`

- Remove duplicate Header component
- Remove duplicate ConvexProvider
- Add status change functionality
- Add amenities management (multi-select)
- Improve form validation

### Task 9: Clean Up Vehicle Assignment in Schedules

**File**: `app/(dashboard)/staff/schedules/page.tsx`

- Show vehicle registration number when assigned
- Allow changing vehicle assignment
- Show vehicle capacity vs schedule totalSeats
- Validate vehicle capacity matches schedule seats

### Task 10: Add Missing Convex Functions

**File**: `convex/schedules.ts`

- Add `remove` mutation for schedule deletion
- Ensure `update` accepts `vehicleId`

## File Changes Summary

### New Files

1. `app/api/admin/invite-staff/route.ts` - Clerk invitation API route
2. `components/dashboard/ScheduleForm.tsx` - Reusable schedule form component

### Modified Files

1. `app/(dashboard)/staff/schedules/page.tsx` - Complete CRUD implementation
2. `app/(dashboard)/staff/routes/page.tsx` - Remove nav, add delete
3. `app/(dashboard)/staff/bookings/page.tsx` - Add search, detail view
4. `app/(dashboard)/admin/staff/invite/page.tsx` - Connect to API
5. `app/(dashboard)/admin/staff/page.tsx` - Remove duplicate invite, connect API
6. `app/(dashboard)/admin/system/page.tsx` - Make functional
7. `app/(dashboard)/staff/routes/vehicles/page.tsx` - Remove duplicates
8. `app/(dashboard)/admin/analytics/page.tsx` - Remove ConvexProvider
9. `app/(dashboard)/admin/revenue/page.tsx` - Remove ConvexProvider
10. `app/(dashboard)/staff/reports/page.tsx` - Remove ConvexProvider
11. `convex/schedules.ts` - Add remove mutation, update create/update
12. `app/api/webhooks/clerk/route.ts` - Handle role from invitation

## Testing Checklist

- [ ] Schedule CRUD works with vehicle assignment
- [ ] Staff invitation sends email and assigns role
- [ ] System settings save and load correctly
- [ ] Booking search and filters work
- [ ] Route delete and status toggle work
- [ ] No duplicate ConvexProviders cause errors
- [ ] All pages render correctly under layouts
- [ ] Vehicle assignment validates capacity

## Production Readiness

- Remove all `alert()` calls, use proper toast/notification system
- Add proper error handling and loading states
- Add form validation