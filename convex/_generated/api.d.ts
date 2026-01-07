/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as analytics from "../analytics.js";
import type * as audit from "../audit.js";
import type * as bookings from "../bookings.js";
import type * as http from "../http.js";
import type * as loyalty from "../loyalty.js";
import type * as notifications from "../notifications.js";
import type * as payments from "../payments.js";
import type * as promotions from "../promotions.js";
import type * as reminders from "../reminders.js";
import type * as reviews from "../reviews.js";
import type * as routes from "../routes.js";
import type * as savedRoutes from "../savedRoutes.js";
import type * as schedules from "../schedules.js";
import type * as systemSettings from "../systemSettings.js";
import type * as users from "../users.js";
import type * as vehicles from "../vehicles.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  analytics: typeof analytics;
  audit: typeof audit;
  bookings: typeof bookings;
  http: typeof http;
  loyalty: typeof loyalty;
  notifications: typeof notifications;
  payments: typeof payments;
  promotions: typeof promotions;
  reminders: typeof reminders;
  reviews: typeof reviews;
  routes: typeof routes;
  savedRoutes: typeof savedRoutes;
  schedules: typeof schedules;
  systemSettings: typeof systemSettings;
  users: typeof users;
  vehicles: typeof vehicles;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
