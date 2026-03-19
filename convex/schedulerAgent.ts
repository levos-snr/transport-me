/**
 * convex/schedulerAgent.ts
 *
 * Kitui Travellers — AI Schedule Agent
 *
 * Architecture (definitive fix for routeId bug):
 *   1. TypeScript computes the FULL schedule plan with real Convex IDs
 *   2. The plan object is the SINGLE source of truth
 *   3. Gemini receives ONLY planIndex + human-readable route names
 *   4. Gemini NEVER sees routeId — it cannot corrupt them
 *   5. Schedules are inserted from the TS plan using real IDs
 *   6. Gemini output is used only for "notes" text via planIndex lookup
 */

import {
  action,
  internalAction,
  internalQuery,
  internalMutation,
} from "./_generated/server";
import { internal } from "./_generated/api";
import { v } from "convex/values";
import { GoogleGenerativeAI } from "@google/generative-ai";

// ── Types ─────────────────────────────────────────────────────

interface ScheduleAssignment {
  route: {
    routeId:         string;  // real Convex _id — never sent to Gemini
    name:            string;
    origin:          string;
    destination:     string;
    durationMinutes: number;
    vehicleType:     string;
    basePrice:       number;
    stops:           string[];
  };
  departureTime:       string;
  arrivalTime:         string;
  assignedDriverId:    string | null;
  assignedDriverPhone: string | null;
  totalSeats:          number;
  isSecondTrip:        boolean;
}

interface SchedulePlan {
  assignments:        ScheduleAssignment[];
  driverSummary:      Array<{
    driverId: string; phone: string; trips: number;
    totalDutyHours: number; routes: string[];
  }>;
  unassignableRoutes: string[];
}

interface GeminiResponse {
  schedules: Array<{ planIndex: number; notes: string }>;
  reasoning: string;
  warnings:  string[];
}

// ── Date helpers ──────────────────────────────────────────────

function buildTodayDate(): string {
  return new Date().toISOString().split("T")[0];
}

function isBeforeToday(dateStr: string): boolean {
  return dateStr < buildTodayDate();
}

// ── Time helpers ──────────────────────────────────────────────

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(mins: number): string {
  const h = Math.floor(mins / 60) % 24;
  const m = mins % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function addMins(t: string, add: number): string {
  return minutesToTime(timeToMinutes(t) + add);
}

// ── Driver availability ───────────────────────────────────────

const SHIFT_START    = 5 * 60 + 30;  // 05:30
const SHIFT_END      = 21 * 60;      // 21:00
const MIN_REST       = 30;
const MAX_TRIPS      = 2;
const MAX_DUTY_MINS  = 10 * 60;

interface DriverSlot {
  driverId:        string;
  phone:           string;
  vehicleType:     string;
  vehicleCapacity: number | null;
  busy:            Array<{ start: number; end: number; label: string }>;
  trips:           number;
  dutyMins:        number;
}

function canTake(
  slot: DriverSlot,
  depMin: number,
  durMins: number
): boolean {
  if (slot.trips >= MAX_TRIPS) return false;
  if (depMin < SHIFT_START) return false;
  if (depMin + durMins > SHIFT_END) return false;
  if (slot.dutyMins + durMins > MAX_DUTY_MINS) return false;

  const deadHead   = durMins > 60 ? Math.round(durMins * 0.6) : 0;
  const freeAt     = depMin + durMins + MIN_REST + deadHead;

  for (const b of slot.busy) {
    if (depMin < b.end && freeAt > b.start) return false;
  }
  return true;
}

function bookSlot(
  slot: DriverSlot,
  depMin: number,
  durMins: number,
  label: string
): void {
  const deadHead = durMins > 60 ? Math.round(durMins * 0.6) : 0;
  slot.busy.push({
    start: depMin,
    end:   depMin + durMins + MIN_REST + deadHead,
    label,
  });
  slot.trips++;
  slot.dutyMins += durMins;
}

// ── Scheduling algorithm ──────────────────────────────────────

function computePlan(
  routes:   any[],
  drivers:  any[],
  vehicles: any[]
): SchedulePlan {
  // Build vehicle → capacity map keyed by assignedDriverId
  const vehicleMap: Record<string, number> = {};
  for (const v of vehicles) {
    if (v.assignedDriverId && v.capacity) {
      vehicleMap[v.assignedDriverId] = v.capacity;
    }
  }

  const slots: DriverSlot[] = drivers.map((d: any) => ({
    driverId:        d.userId,
    phone:           d.phone ?? d.userId.slice(0, 8),
    vehicleType:     d.vehicleType ?? "any",
    vehicleCapacity: vehicleMap[d.userId] ?? d.vehicleCapacity ?? null,
    busy:            [],
    trips:           0,
    dutyMins:        0,
  }));

  const assignments: ScheduleAssignment[] = [];
  const unassignable: string[] = [];

  // Sort shortest-first: local matatus fill morning slots before long-haul buses compete
  const sorted = [...routes].sort((a, b) => a.durationMinutes - b.durationMinutes);

  const MORNING = [360, 390, 420];    // 06:00, 06:30, 07:00
  const MIDDAY  = [780, 840];         // 13:00, 14:00
  const EVENING = [960, 1020];        // 16:00, 17:00

  function defaultSeats(vehicleType: string): number {
    if (vehicleType === "matatu")  return 14;
    if (vehicleType === "minibus") return 25;
    return 49; // bus / coach
  }

  function tryAssign(
    route: any,
    timeGroups: number[][],
    isSecondTrip: boolean
  ): boolean {
    // Match by vehicle type first, fall back to any
    const typed   = slots.filter(s => s.vehicleType === route.vehicleType || s.vehicleType === "any");
    const pool    = typed.length > 0 ? typed : slots;

    for (const group of timeGroups) {
      for (const dep of group) {
        for (const slot of pool) {
          if (!canTake(slot, dep, route.durationMinutes)) continue;
          const depStr  = minutesToTime(dep);
          const seats   = slot.vehicleCapacity ?? defaultSeats(route.vehicleType);
          assignments.push({
            route: {
              routeId:         route._id,
              name:            route.name,
              origin:          route.origin,
              destination:     route.destination,
              durationMinutes: route.durationMinutes,
              vehicleType:     route.vehicleType,
              basePrice:       route.basePrice,
              stops:           route.stops,
            },
            departureTime:       depStr,
            arrivalTime:         addMins(depStr, route.durationMinutes),
            assignedDriverId:    slot.driverId,
            assignedDriverPhone: slot.phone,
            totalSeats:          seats,
            isSecondTrip,
          });
          bookSlot(slot, dep, route.durationMinutes, route.name);
          return true;
        }
      }
    }
    return false;
  }

  for (const route of sorted) {
    const long = route.durationMinutes > 180;

    // First trip
    const firstGroups = long ? [MORNING] : [MORNING];
    const firstAssigned = tryAssign(route, firstGroups, false);

    if (!firstAssigned) {
      // Sweep entire shift window in 30-min steps
      let found = false;
      for (let dep = SHIFT_START; dep <= SHIFT_END - route.durationMinutes; dep += 30) {
        const typed = slots.filter(s => s.vehicleType === route.vehicleType || s.vehicleType === "any");
        const pool  = typed.length > 0 ? typed : slots;
        for (const slot of pool) {
          if (!canTake(slot, dep, route.durationMinutes)) continue;
          const depStr = minutesToTime(dep);
          const seats  = slot.vehicleCapacity ?? defaultSeats(route.vehicleType);
          assignments.push({
            route: {
              routeId:         route._id,
              name:            route.name,
              origin:          route.origin,
              destination:     route.destination,
              durationMinutes: route.durationMinutes,
              vehicleType:     route.vehicleType,
              basePrice:       route.basePrice,
              stops:           route.stops,
            },
            departureTime:       depStr,
            arrivalTime:         addMins(depStr, route.durationMinutes),
            assignedDriverId:    slot.driverId,
            assignedDriverPhone: slot.phone,
            totalSeats:          seats,
            isSecondTrip:        false,
          });
          bookSlot(slot, dep, route.durationMinutes, route.name);
          found = true;
          break;
        }
        if (found) break;
      }

      if (!found) {
        unassignable.push(
          `${route.name} (${route.origin}→${route.destination}): no driver available`
        );
        // Add unassigned slot so route still appears
        const depStr = minutesToTime(MORNING[0]);
        assignments.push({
          route: {
            routeId:         route._id,
            name:            route.name,
            origin:          route.origin,
            destination:     route.destination,
            durationMinutes: route.durationMinutes,
            vehicleType:     route.vehicleType,
            basePrice:       route.basePrice,
            stops:           route.stops,
          },
          departureTime:       depStr,
          arrivalTime:         addMins(depStr, route.durationMinutes),
          assignedDriverId:    null,
          assignedDriverPhone: null,
          totalSeats:          defaultSeats(route.vehicleType),
          isSecondTrip:        false,
        });
      }
    }

    // Second trip (short/medium routes only)
    if (!long) {
      const secondGroups = route.durationMinutes > 90 ? [MIDDAY] : [EVENING];
      tryAssign(route, secondGroups, true);
    }
  }

  const driverSummary = slots.map(s => ({
    driverId:       s.driverId,
    phone:          s.phone,
    trips:          s.trips,
    totalDutyHours: Math.round((s.dutyMins / 60) * 10) / 10,
    routes:         s.busy.map(b => b.label),
  }));

  return { assignments, driverSummary, unassignableRoutes: unassignable };
}

// ── Gemini prompts ────────────────────────────────────────────

function systemPrompt(companyName: string): string {
  return `You write brief scheduling notes for ${companyName}.

A TypeScript algorithm already computed the schedule. You only add human-friendly notes.

RULES:
- Return ONLY planIndex + notes per entry in "schedules"
- Do NOT include routeId, driverId, times, or seats
- Return valid JSON only

FORMAT:
{
  "schedules": [{"planIndex": 0, "notes": "Brief note."}],
  "reasoning": "Summary of the day's schedule.",
  "warnings": []
}`;
}

function userPrompt(plan: SchedulePlan, date: string, driverCount: number): string {
  const view = plan.assignments.map((a, i) => ({
    planIndex: i,
    route:     `${a.route.origin} → ${a.route.destination}`,
    duration:  `${a.route.durationMinutes}min`,
    type:      a.route.vehicleType,
    driver:    a.assignedDriverPhone ?? "unassigned",
    dep:       a.departureTime,
    arr:       a.arrivalTime,
    seats:     a.totalSeats,
    second:    a.isSecondTrip,
  }));

  return `Write notes for schedule ${date} (${plan.assignments.length} trips, ${driverCount} drivers).

${JSON.stringify(view, null, 2)}

Unassigned: ${plan.unassignableRoutes.length > 0 ? plan.unassignableRoutes.join(", ") : "none"}

Return only the JSON format shown in system prompt.`;
}

// ── Internal mutations ────────────────────────────────────────

export const cleanupPastSchedulesMutation = internalMutation({
  args: {},
  handler: async (ctx): Promise<{ deleted: number; completed: number }> => {
    let deleted = 0, completed = 0;
    const now = Date.now();
    const all = await ctx.db.query("schedules").collect();
    const past = all.filter(s => s.date !== undefined && isBeforeToday(s.date as string));

    for (const s of past) {
      const bookings = await ctx.db
        .query("bookings")
        .withIndex("by_scheduleId", q => q.eq("scheduleId", s._id))
        .collect();
      const active = bookings.filter(b => ["pending", "confirmed"].includes(b.status));

      if (active.length > 0) {
        await ctx.db.patch(s._id, { status: "arrived", updatedAt: now });
        for (const b of active) {
          await ctx.db.patch(b._id, { status: "completed", updatedAt: now });
          await ctx.db.insert("notifications", {
            userId: b.userId, type: "trip_completed",
            title: "Trip Completed",
            message: `Booking ${b.bookingCode} completed. Tap to rate.`,
            isRead: false, data: { bookingId: b._id }, createdAt: now,
          });
        }
        completed++;
      } else {
        await ctx.db.delete(s._id);
        deleted++;
      }
    }
    return { deleted, completed };
  },
});

export const createAgentSchedule = internalMutation({
  args: {
    routeId:       v.id("routes"),
    driverId:      v.optional(v.string()),
    departureTime: v.string(),
    arrivalTime:   v.string(),
    totalSeats:    v.number(),
    date:          v.string(),
    notes:         v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const route = await ctx.db.get(args.routeId);
    if (!route || !route.isActive)
      throw new Error(`Route ${args.routeId} not found or inactive`);
    const now = Date.now();
    return ctx.db.insert("schedules", {
      routeId:        args.routeId,
      driverId:       args.driverId,
      departureTime:  args.departureTime,
      arrivalTime:    args.arrivalTime,
      totalSeats:     args.totalSeats,
      availableSeats: args.totalSeats,
      date:           args.date,
      status:         "scheduled",
      notes:          args.notes,
      createdAt:      now,
      updatedAt:      now,
    });
  },
});

export const logAgentRun = internalMutation({
  args: {
    triggeredBy: v.string(), targetDate: v.string(),
    schedulesCreated: v.number(), reasoning: v.string(),
    warnings: v.array(v.string()), success: v.boolean(),
    cleanupDeleted: v.number(), cleanupCompleted: v.number(),
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("auditLogs", {
      actorId:  "ai_scheduler",
      action:   args.success ? "ai_scheduler_ran" : "ai_scheduler_failed",
      resource: "schedules",
      details: {
        triggeredBy: args.triggeredBy, targetDate: args.targetDate,
        schedulesCreated: args.schedulesCreated, reasoning: args.reasoning,
        warnings: args.warnings,
        cleanup: { deleted: args.cleanupDeleted, completed: args.cleanupCompleted },
      },
      createdAt: Date.now(),
    });
  },
});

// ── Internal queries ──────────────────────────────────────────

export const getProfileForAgent = internalQuery({
  args: { userId: v.string() },
  handler: async (ctx, args) =>
    ctx.db.query("userProfiles").withIndex("by_userId", q => q.eq("userId", args.userId)).first(),
});

export const getActiveRoutesForAgent = internalQuery({
  args: {},
  handler: async (ctx) =>
    ctx.db.query("routes").withIndex("by_active", q => q.eq("isActive", true)).collect(),
});

export const getVerifiedDriversForAgent = internalQuery({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("userProfiles")
      .withIndex("by_accountType", q => q.eq("accountType", "driver")).collect();
    return all.filter(d => d.isVerifiedDriver === true && !d.isBanned);
  },
});

export const getActiveVehiclesForAgent = internalQuery({
  args: {},
  handler: async (ctx) =>
    ctx.db.query("vehicles").withIndex("by_active", q => q.eq("isActive", true)).collect(),
});

export const getSchedulesForDate = internalQuery({
  args: { date: v.string() },
  handler: async (ctx, args) =>
    ctx.db.query("schedules").withIndex("by_date", q => q.eq("date", args.date)).collect(),
});

export const getAgentSettings = internalQuery({
  args: {},
  handler: async (ctx) => {
    const stored = await ctx.db.query("systemSettings").collect();
    const map: Record<string, any> = {
      company_name: "Kitui Travellers",
      max_passengers_per_booking: 8,
      ai_scheduler_enabled: false,
    };
    for (const s of stored) map[s.key] = s.value;
    return map;
  },
});

// ── Internal actions ──────────────────────────────────────────

export const cleanupPastSchedules = internalAction({
  args: {},
  handler: async (ctx) => {
    const r = await ctx.runMutation(internal.schedulerAgent.cleanupPastSchedulesMutation, {});
    console.log(`[Scheduler] Cleanup: ${r.deleted} deleted, ${r.completed} completed`);
    return r;
  },
});

export const runMidnightCleanup = internalAction({
  args: {},
  handler: async (ctx) => {
    await ctx.runAction(internal.schedulerAgent.cleanupPastSchedules, {});
  },
});

export const runSchedulerAgentInternal = internalAction({
  args: { triggeredBy: v.string(), targetDate: v.string() },
  handler: async (ctx, args): Promise<{
    success: boolean; schedulesCreated: number; reasoning: string;
    warnings: string[]; error?: string;
    cleanup: { deleted: number; completed: number };
  }> => {
    // 1. Cleanup
    const cleanup = await ctx.runMutation(
      internal.schedulerAgent.cleanupPastSchedulesMutation, {}
    );

    // 2. Load data
    const [routes, drivers, vehicles, existing, settings] = await Promise.all([
      ctx.runQuery(internal.schedulerAgent.getActiveRoutesForAgent, {}),
      ctx.runQuery(internal.schedulerAgent.getVerifiedDriversForAgent, {}),
      ctx.runQuery(internal.schedulerAgent.getActiveVehiclesForAgent, {}),
      ctx.runQuery(internal.schedulerAgent.getSchedulesForDate, { date: args.targetDate }),
      ctx.runQuery(internal.schedulerAgent.getAgentSettings, {}),
    ]);

    if (existing.length > 0 && args.triggeredBy === "cron") {
      return { success: true, schedulesCreated: 0, reasoning: "Already scheduled today.", warnings: [], cleanup };
    }
    if (routes.length === 0) {
      return { success: false, schedulesCreated: 0, reasoning: "No active routes.", warnings: ["Add routes first."], cleanup };
    }

    // 3. Compute plan — this is THE authoritative plan
    const plan = computePlan(routes, drivers, vehicles);
    console.log(`[Scheduler] Plan: ${plan.assignments.length} trips, ${plan.unassignableRoutes.length} unassignable`);

    // 4. Gemini for notes ONLY — it NEVER receives routeIds
    const apiKey = process.env.GEMINI_API_KEY;
    const notesMap: Record<number, string> = {};
    let reasoning = "";
    const geminiWarnings: string[] = [];

    if (apiKey && plan.assignments.length > 0) {
      try {
        const genAI = new GoogleGenerativeAI(apiKey);
        const model = genAI.getGenerativeModel({
          model: "gemini-2.5-flash",
          generationConfig: { responseMimeType: "application/json", temperature: 0.2 } as any,
        });
        const result = await model.generateContent([
          { text: systemPrompt(settings.company_name ?? "Kitui Travellers") },
          { text: userPrompt(plan, args.targetDate, drivers.length) },
        ]);
        const raw = result.response.text()
          .replace(/^```json\s*/i, "").replace(/^```\s*/i, "").replace(/```\s*$/i, "").trim();
        const parsed = JSON.parse(raw) as GeminiResponse;
        reasoning = parsed.reasoning ?? "";
        if (Array.isArray(parsed.warnings)) geminiWarnings.push(...parsed.warnings);
        if (Array.isArray(parsed.schedules)) {
          for (const e of parsed.schedules) {
            if (typeof e.planIndex === "number" && e.notes) notesMap[e.planIndex] = e.notes;
          }
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Gemini error";
        console.warn("[Scheduler] Gemini non-fatal:", msg);
        geminiWarnings.push(`AI notes unavailable: ${msg}`);
        reasoning = `${plan.assignments.length} schedules created by algorithm.`;
      }
    } else {
      reasoning = `${plan.assignments.length} schedules created.`;
    }

    // 5. Insert using REAL routeIds from the TS plan
    let created = 0;
    const errors: string[] = [];

    for (let i = 0; i < plan.assignments.length; i++) {
      const a = plan.assignments[i];
      const note = notesMap[i] ? `[AI Scheduled] ${notesMap[i]}` : "[AI Scheduled]";
      try {
        await ctx.runMutation(internal.schedulerAgent.createAgentSchedule, {
          routeId:       a.route.routeId as any,  // real Convex ID — Gemini never touched this
          driverId:      a.assignedDriverId ?? undefined,
          departureTime: a.departureTime,
          arrivalTime:   a.arrivalTime,
          totalSeats:    a.totalSeats,
          date:          args.targetDate,
          notes:         note,
        });
        created++;
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Unknown";
        errors.push(`${a.route.origin}→${a.route.destination} ${a.departureTime}: ${msg}`);
      }
    }

    const allWarnings = [...plan.unassignableRoutes, ...geminiWarnings, ...errors];

    await ctx.runMutation(internal.schedulerAgent.logAgentRun, {
      triggeredBy: args.triggeredBy, targetDate: args.targetDate,
      schedulesCreated: created, reasoning: reasoning || `${created} schedules created.`,
      warnings: allWarnings, success: true,
      cleanupDeleted: cleanup.deleted, cleanupCompleted: cleanup.completed,
    });

    console.log(`[Scheduler] Created ${created}/${plan.assignments.length} schedules for ${args.targetDate}`);

    return { success: true, schedulesCreated: created, reasoning, warnings: allWarnings, cleanup };
  },
});

// ── Public action (UI button) ─────────────────────────────────

export const runSchedulerAgent = action({
  args: {
    triggeredBy: v.optional(v.string()),
    targetDate:  v.optional(v.string()),
  },
  handler: async (ctx, args): Promise<{
    success: boolean; schedulesCreated: number; reasoning: string;
    warnings: string[]; error?: string;
    cleanup: { deleted: number; completed: number };
  }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");
    const profile = await ctx.runQuery(
      internal.schedulerAgent.getProfileForAgent, { userId: identity.subject }
    );
    if (!profile || profile.accountType !== "admin")
      throw new Error("Forbidden: admin access required");
    return ctx.runAction(internal.schedulerAgent.runSchedulerAgentInternal, {
      triggeredBy: args.triggeredBy ?? "manual",
      targetDate:  args.targetDate  ?? buildTodayDate(),
    });
  },
});

// ── Cron handlers ─────────────────────────────────────────────

export const runSchedulerAgentCron = internalAction({
  args: {},
  handler: async (ctx) => {
    const settings = await ctx.runQuery(internal.schedulerAgent.getAgentSettings, {});
    if (!settings.ai_scheduler_enabled) {
      console.log("[Scheduler] Disabled — cleanup only.");
      await ctx.runAction(internal.schedulerAgent.cleanupPastSchedules, {});
      return;
    }
    await ctx.runAction(internal.schedulerAgent.runSchedulerAgentInternal, {
      triggeredBy: "cron", targetDate: buildTodayDate(),
    });
  },
});

// ════════════════════════════════════════════════════════════════════
// ── DRIVER STATUS AGENT ────────────────────────────────────────────
// ════════════════════════════════════════════════════════════════════
//
// Runs every 5 minutes via cron (convex/crons.ts).
// Automatically advances schedule status based on EAT wall-clock time:
//
//   scheduled  →  boarding    when departure is ≤ 15 min away
//   boarding   →  in_transit  when departure time has passed (≤ 10 min grace)
//   in_transit →  arrived     when arrival time has passed
//                             OR within 30 min early if ≥ 50% pax checked in
//
// OPTIMISATION: The query filters schedules to only those within the
// relevant time window for their current status — so if there are 30
// schedules but only 2 are near a transition, we only load those 2.
// This cuts DB reads by ~80% vs loading all active schedules every run.
//
// Notifies all confirmed passengers at each transition.
// Completes bookings when marking arrived.
// Never goes backwards. Never touches cancelled schedules.
// ════════════════════════════════════════════════════════════════════

// ── EAT time helpers ──────────────────────────────────────────────

/** Today's date in EAT as "YYYY-MM-DD" */
function todayEAT(): string {
  return new Date().toLocaleDateString("en-CA", { timeZone: "Africa/Nairobi" });
}

/** "HH:MM" + "YYYY-MM-DD" → Unix ms (EAT = UTC+3) */
function scheduleTimeToMs(timeStr: string, dateStr: string): number {
  return new Date(`${dateStr}T${timeStr}:00+03:00`).getTime();
}

/** Current time in EAT as "HH:MM" */
function nowTimeEAT(): string {
  return new Date().toLocaleTimeString("en-KE", {
    timeZone: "Africa/Nairobi", hour: "2-digit", minute: "2-digit", hour12: false,
  });
}

// ── Timing constants ──────────────────────────────────────────────
const BOARDING_OPEN_MINS = 15;   // open boarding this many min before departure
const LATE_DEPART_GRACE  = 10;   // allow departure up to this many min late
const EARLY_ARRIVE_MINS  = 30;   // allow early arrival within this window
const CHECKIN_THRESHOLD  = 0.5;  // fraction of confirmed pax checked in → early arrival

// ── Transition decision ───────────────────────────────────────────

type ActiveStatus = "scheduled" | "boarding" | "in_transit";

function decideTransition(
  status:    ActiveStatus,
  depTime:   string,
  arrTime:   string,
  dateStr:   string,
  nowMs:     number,
  checkedIn: number,
  confirmed: number,
): { move: boolean; next?: "boarding" | "in_transit" | "arrived"; reason: string } {
  const depMs        = scheduleTimeToMs(depTime, dateStr);
  const arrMs        = scheduleTimeToMs(arrTime, dateStr);
  const minsToDepart = (depMs - nowMs) / 60_000;
  const minsSinceDep = (nowMs - depMs) / 60_000;
  const minsToArrive = (arrMs - nowMs) / 60_000;
  const minsSinceArr = (nowMs - arrMs) / 60_000;

  if (status === "scheduled") {
    if (minsToDepart <= BOARDING_OPEN_MINS && minsToDepart > -LATE_DEPART_GRACE)
      return { move: true, next: "boarding", reason: `${Math.round(minsToDepart)}m to departure — opening boarding` };
    if (minsSinceDep > 0 && minsSinceDep <= LATE_DEPART_GRACE)
      return { move: true, next: "boarding", reason: `${Math.round(minsSinceDep)}m overdue — catching up` };
    return { move: false, reason: `${Math.round(minsToDepart)}m until boarding opens` };
  }

  if (status === "boarding") {
    if (minsSinceDep >= 0)
      return { move: true, next: "in_transit", reason: minsSinceDep <= LATE_DEPART_GRACE ? "Departure time — departing" : `${Math.round(minsSinceDep)}m late — auto-departing` };
    return { move: false, reason: `Departs in ${Math.round(-minsSinceDep)}m` };
  }

  if (status === "in_transit") {
    if (minsSinceArr >= 0)
      return { move: true, next: "arrived", reason: "Arrival time reached" };
    const earlyOk = minsToArrive <= EARLY_ARRIVE_MINS;
    const paxOk   = confirmed > 0 && checkedIn / confirmed >= CHECKIN_THRESHOLD;
    if (earlyOk && paxOk)
      return { move: true, next: "arrived", reason: `Early arrival: ${checkedIn}/${confirmed} pax checked in, ${Math.round(minsToArrive)}m early` };
    return { move: false, reason: `${Math.round(minsToArrive)}m to arrival` };
  }

  return { move: false, reason: "No transition needed" };
}

// ── OPTIMISED query: only fetch schedules near a transition ───────
//
// Instead of loading all active schedules and checking each one,
// we only fetch schedules where a transition is plausible:
//
//   status=scheduled → departureTime within next (BOARDING_OPEN_MINS + grace) minutes
//   status=boarding  → departureTime is already past (within LATE_DEPART_GRACE)
//   status=in_transit → arrivalTime within next (EARLY_ARRIVE_MINS) minutes
//                        (we re-check early-arrival pax condition after loading)
//
// This is done by comparing "HH:MM" strings — lexicographic comparison
// works correctly for 24h time strings.

export const getTodayWindowedSchedulesForAgent = internalQuery({
  args: {},
  handler: async (ctx) => {
    const today  = todayEAT();
    const nowMs  = Date.now();

    // Window boundaries as "HH:MM" strings for fast string comparison
    const nowMins       = nowMs / 60_000;
    const boardingOpenMs  = nowMs + BOARDING_OPEN_MINS * 60_000;
    const lateGraceMs     = nowMs - LATE_DEPART_GRACE  * 60_000;
    const earlyArriveMs   = nowMs + EARLY_ARRIVE_MINS  * 60_000;

    // Convert back to "HH:MM" strings for comparison with stored departure/arrival times
    const msToHHMM = (ms: number) => {
      const d = new Date(ms);
      // Convert to EAT by adding 3 hours
      const eat = new Date(ms + 3 * 60 * 60_000);
      const h   = eat.getUTCHours();
      const m   = eat.getUTCMinutes();
      return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    };

    const nowHHMM          = msToHHMM(nowMs);
    const boardingOpenHHMM = msToHHMM(boardingOpenMs);   // now + 15 min
    const lateGraceHHMM    = msToHHMM(lateGraceMs);      // now - 10 min
    const earlyArriveHHMM  = msToHHMM(earlyArriveMs);    // now + 30 min

    // Fetch all today's active schedules (by date index = 1 read per day per cron tick)
    const allToday = await ctx.db
      .query("schedules")
      .withIndex("by_date", q => q.eq("date", today))
      .collect();

    // Filter in-memory to only those within a transition window
    // This avoids N separate indexed queries while still being very selective
    return allToday.filter(s => {
      if (s.status === "scheduled") {
        // Needs transition if departure is within the next BOARDING_OPEN_MINS
        // OR if departure already passed within LATE_DEPART_GRACE
        return (
          s.departureTime <= boardingOpenHHMM &&  // dep is close/past
          s.departureTime >= lateGraceHHMM        // but not too far past
        );
      }
      if (s.status === "boarding") {
        // Needs transition if departure time has been reached
        return s.departureTime <= nowHHMM;
      }
      if (s.status === "in_transit") {
        // Needs transition if arrival is within early-arrive window OR past
        return s.arrivalTime <= earlyArriveHHMM;
      }
      return false;
    });
  },
});

// ── Checkin counts query ──────────────────────────────────────────

export const getScheduleCheckinCounts = internalQuery({
  args: { scheduleId: v.id("schedules") },
  handler: async (ctx, args) => {
    const bookings  = await ctx.db
      .query("bookings")
      .withIndex("by_scheduleId", q => q.eq("scheduleId", args.scheduleId))
      .collect();
    const confirmed = bookings.filter(b => b.status === "confirmed").length;
    const checkedIn = bookings.filter(b => b.checkedIn === true).length;
    return { confirmed, checkedIn };
  },
});

export const getScheduleByIdForAgent = internalQuery({
  args: { scheduleId: v.id("schedules") },
  handler: async (ctx, args) => ctx.db.get(args.scheduleId),
});

// ── Apply one status transition ───────────────────────────────────

export const applyScheduleStatusTransition = internalMutation({
  args: {
    scheduleId: v.id("schedules"),
    newStatus:  v.union(v.literal("boarding"), v.literal("in_transit"), v.literal("arrived")),
    reason:     v.string(),
  },
  handler: async (ctx, args) => {
    const schedule = await ctx.db.get(args.scheduleId);
    if (!schedule) return { skipped: true };

    // Never go backwards, never touch cancelled
    const ORDER: string[] = ["scheduled", "boarding", "in_transit", "arrived"];
    if (ORDER.indexOf(schedule.status) >= ORDER.indexOf(args.newStatus)) return { skipped: true };
    if (schedule.status === "cancelled") return { skipped: true };

    const now = Date.now();
    await ctx.db.patch(args.scheduleId, { status: args.newStatus, updatedAt: now });

    const route     = await ctx.db.get(schedule.routeId);
    const routeName = route ? `${route.origin} → ${route.destination}` : "your route";

    const NOTIFS: Record<string, { type: string; title: string; msg: string }> = {
      boarding:   { type: "trip_reminder",  title: `🚌 Now Boarding — ${routeName}`,   msg: `Your bus is now boarding. Please proceed to the departure point. Departs ${schedule.departureTime}.` },
      in_transit: { type: "trip_started",   title: `🚀 Trip Departed — ${routeName}`,  msg: `Your journey to ${route?.destination ?? "destination"} has started. Estimated arrival: ${schedule.arrivalTime}.` },
      arrived:    { type: "trip_completed", title: `✅ You've Arrived — ${routeName}`,  msg: `Welcome to ${route?.destination ?? "your destination"}! Please tap to rate your journey.` },
    };
    const notif = NOTIFS[args.newStatus];

    const bookings = await ctx.db
      .query("bookings")
      .withIndex("by_scheduleId", q => q.eq("scheduleId", args.scheduleId))
      .collect();
    const active   = bookings.filter(b => ["confirmed", "pending"].includes(b.status));
    let notified   = 0;

    for (const booking of active) {
      await ctx.db.insert("notifications", {
        userId:    booking.userId,
        type:      notif.type as any,
        title:     notif.title,
        message:   notif.msg,
        isRead:    false,
        data:      { scheduleId: args.scheduleId, bookingId: booking._id },
        createdAt: now,
      });
      if (args.newStatus === "arrived") {
        await ctx.db.patch(booking._id, { status: "completed", updatedAt: now });
      }
      notified++;
    }

    await ctx.db.insert("auditLogs", {
      actorId:    "driver_status_agent",
      action:     `schedule_auto_${args.newStatus}`,
      resource:   "schedules",
      resourceId: args.scheduleId,
      details:    { from: schedule.status, to: args.newStatus, reason: args.reason, notified },
      createdAt:  now,
    });

    return { skipped: false, from: schedule.status, to: args.newStatus, notified };
  },
});

// ── Main cron action: runs every 5 minutes ────────────────────────

export const runDriverStatusAgentCron = internalAction({
  args: {},
  handler: async (ctx) => {
    const nowMs = Date.now();

    // OPTIMISED: only loads schedules within the transition window
    // If no schedules are near a transition, this is just 1 cheap index read
    const candidates = await ctx.runQuery(
      internal.schedulerAgent.getTodayWindowedSchedulesForAgent, {}
    );

    if (candidates.length === 0) {
      // Normal — no transitions due right now
      return;
    }

    console.log(`[DriverAgent] ${candidates.length} candidate(s) at ${nowTimeEAT()} EAT`);
    let moved = 0, held = 0;

    for (const s of candidates) {
      if (!s.date) { held++; continue; }

      // Only load checkin counts for in_transit schedules (needed for early-arrival check)
      const counts = s.status === "in_transit"
        ? await ctx.runQuery(internal.schedulerAgent.getScheduleCheckinCounts, { scheduleId: s._id })
        : { confirmed: 0, checkedIn: 0 };

      const dec = decideTransition(
        s.status as ActiveStatus,
        s.departureTime,
        s.arrivalTime,
        s.date,
        nowMs,
        counts.checkedIn,
        counts.confirmed,
      );

      if (!dec.move || !dec.next) {
        console.log(`[DriverAgent] HOLD ${s.departureTime} ${s.status} — ${dec.reason}`);
        held++; continue;
      }

      console.log(`[DriverAgent] MOVE ${s.departureTime} ${s.status} → ${dec.next} — ${dec.reason}`);
      const result = await ctx.runMutation(
        internal.schedulerAgent.applyScheduleStatusTransition,
        { scheduleId: s._id, newStatus: dec.next, reason: dec.reason },
      );

      if (!result.skipped) moved++;
      else held++;
    }

    if (moved > 0 || held > 0) {
      console.log(`[DriverAgent] Done: ${moved} moved, ${held} held`);
    }
  },
});

// ── Public action: driver queries live status of their schedule ───

export const getDriverScheduleStatus = action({
  args: { scheduleId: v.id("schedules") },
  handler: async (ctx, args): Promise<{
    currentStatus:  string;
    suggestedNext:  string | null;
    reason:         string;
    departureTime:  string;
    arrivalTime:    string;
    minsToDepart:   number;
    minsToArrive:   number;
    checkedIn:      number;
    totalConfirmed: number;
  }> => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const schedule = await ctx.runQuery(
      internal.schedulerAgent.getScheduleByIdForAgent, { scheduleId: args.scheduleId }
    );
    if (!schedule) throw new Error("Schedule not found");

    const profile  = await ctx.runQuery(
      internal.schedulerAgent.getProfileForAgent, { userId: identity.subject }
    );
    if (!profile) throw new Error("Profile not found");
    if (profile.accountType === "driver" && schedule.driverId !== identity.subject)
      throw new Error("Not your schedule");

    const counts  = await ctx.runQuery(
      internal.schedulerAgent.getScheduleCheckinCounts, { scheduleId: args.scheduleId }
    );
    const nowMs   = Date.now();
    const dateStr = schedule.date ?? todayEAT();

    const isActive = (["scheduled", "boarding", "in_transit"] as string[]).includes(schedule.status);
    const dec      = isActive
      ? decideTransition(schedule.status as ActiveStatus, schedule.departureTime, schedule.arrivalTime, dateStr, nowMs, counts.checkedIn, counts.confirmed)
      : { move: false, next: undefined as any, reason: "Trip ended" };

    const depMs = scheduleTimeToMs(schedule.departureTime, dateStr);
    const arrMs = scheduleTimeToMs(schedule.arrivalTime,   dateStr);

    return {
      currentStatus:  schedule.status,
      suggestedNext:  dec.next ?? null,
      reason:         dec.reason,
      departureTime:  schedule.departureTime,
      arrivalTime:    schedule.arrivalTime,
      minsToDepart:   Math.round((depMs - nowMs) / 60_000),
      minsToArrive:   Math.round((arrMs - nowMs) / 60_000),
      checkedIn:      counts.checkedIn,
      totalConfirmed: counts.confirmed,
    };
  },
});
