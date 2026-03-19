/**
 * convex/crons.ts — Kitui Travellers Scheduled Jobs
 *
 * Job 1 — 00:00 EAT (21:00 UTC): Midnight Cleanup
 *   Removes past schedules (keeps those with bookings as "arrived").
 *
 * Job 2 — 06:00 EAT (03:00 UTC): AI Daily Scheduler
 *   Generates today's schedules via Gemini if ai_scheduler_enabled.
 *
 * Job 3 — Every 5 minutes: Driver Status Agent
 *   Advances schedule status based on EAT wall-clock time.
 *   OPTIMISED: only loads schedules within the transition window —
 *   if no transitions are due the cron costs just 1 cheap index read.
 *
 *   Transitions:
 *     scheduled  → boarding    (15 min before departure)
 *     boarding   → in_transit  (at departure time, ≤10 min grace)
 *     in_transit → arrived     (at arrival time, or early if ≥50% pax checked in)
 */

import { cronJobs } from "convex/server";
import { internal }  from "./_generated/api";

const crons = cronJobs();

// Midnight cleanup — 00:00 EAT = 21:00 UTC
crons.daily(
  "midnight-schedule-cleanup",
  { hourUTC: 21, minuteUTC: 0 },
  internal.schedulerAgent.runMidnightCleanup
);

// AI daily scheduler — 06:00 EAT = 03:00 UTC
crons.daily(
  "ai-daily-scheduler",
  { hourUTC: 3, minuteUTC: 0 },
  internal.schedulerAgent.runSchedulerAgentCron
);

// Driver Status Agent — every 5 minutes
crons.interval(
  "driver-status-agent",
  { minutes: 5 },
  internal.schedulerAgent.runDriverStatusAgentCron
);

export default crons;
