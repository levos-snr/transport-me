/**
 * convex/seed.ts
 *
 * Run with:  bunx --bun convex run seed:seedRoutes
 */

import { internalMutation } from "./_generated/server";

const KITUI_ROUTES = [
  // ── Kitui → major cities ─────────────────────────────────
  { name: "Kitui Express", origin: "Kitui", destination: "Nairobi", distanceKm: 170, durationMinutes: 210, basePrice: 700, vehicleType: "bus", amenities: ["ac"], stops: ["Machakos"] },
  { name: "Kitui Coastal Link", origin: "Kitui", destination: "Mombasa", distanceKm: 400, durationMinutes: 480, basePrice: 1200, vehicleType: "coach", amenities: ["ac", "wifi", "charging"], stops: ["Kibwezi", "Voi"] },
  { name: "Kitui–Machakos Shuttle", origin: "Kitui", destination: "Machakos", distanceKm: 75, durationMinutes: 90, basePrice: 300, vehicleType: "minibus", amenities: ["ac"], stops: [] },
  { name: "Kitui–Embu Connect", origin: "Kitui", destination: "Embu", distanceKm: 120, durationMinutes: 150, basePrice: 450, vehicleType: "bus", amenities: ["ac"], stops: [] },
  { name: "Kitui–Thika Express", origin: "Kitui", destination: "Thika", distanceKm: 140, durationMinutes: 180, basePrice: 550, vehicleType: "bus", amenities: ["ac"], stops: ["Kangundo"] },
  { name: "Kitui–Garissa Traveller", origin: "Kitui", destination: "Garissa", distanceKm: 250, durationMinutes: 330, basePrice: 900, vehicleType: "bus", amenities: ["ac"], stops: ["Mwingi"] },
  { name: "Kitui–Meru Highland", origin: "Kitui", destination: "Meru", distanceKm: 220, durationMinutes: 270, basePrice: 800, vehicleType: "bus", amenities: ["ac"], stops: ["Embu"] },
  { name: "Kitui–Nyeri Link", origin: "Kitui", destination: "Nyeri", distanceKm: 210, durationMinutes: 270, basePrice: 750, vehicleType: "bus", amenities: ["ac"], stops: ["Embu"] },
  { name: "Kitui–Isiolo Connect", origin: "Kitui", destination: "Isiolo", distanceKm: 260, durationMinutes: 330, basePrice: 950, vehicleType: "bus", amenities: ["ac"], stops: ["Meru"] },
  { name: "Kitui–Eldoret Fast", origin: "Kitui", destination: "Eldoret", distanceKm: 450, durationMinutes: 540, basePrice: 1400, vehicleType: "coach", amenities: ["ac", "wifi", "charging"], stops: ["Nairobi", "Nakuru"] },
  { name: "Kitui–Kisumu Lake Express", origin: "Kitui", destination: "Kisumu", distanceKm: 480, durationMinutes: 570, basePrice: 1500, vehicleType: "coach", amenities: ["ac", "wifi", "charging"], stops: ["Nairobi"] },
  { name: "Kitui–Nakuru Valley", origin: "Kitui", destination: "Nakuru", distanceKm: 320, durationMinutes: 390, basePrice: 1100, vehicleType: "bus", amenities: ["ac"], stops: ["Nairobi"] },

  // ── Kitui Town → local towns ──────────────────────────────
  { name: "Kitui–Mwingi Matatu", origin: "Kitui Town", destination: "Mwingi", distanceKm: 65, durationMinutes: 75, basePrice: 200, vehicleType: "matatu", amenities: [], stops: [] },
  { name: "Kitui–Mutomo Shuttle", origin: "Kitui Town", destination: "Mutomo", distanceKm: 80, durationMinutes: 90, basePrice: 250, vehicleType: "matatu", amenities: [], stops: [] },
  { name: "Kitui–Ikutha Link", origin: "Kitui Town", destination: "Ikutha", distanceKm: 120, durationMinutes: 150, basePrice: 350, vehicleType: "minibus", amenities: [], stops: ["Mutomo"] },
  { name: "Kitui–Kyuso Traveller", origin: "Kitui Town", destination: "Kyuso", distanceKm: 110, durationMinutes: 135, basePrice: 320, vehicleType: "minibus", amenities: [], stops: ["Mwingi"] },
  { name: "Kitui–Migwani Express", origin: "Kitui Town", destination: "Migwani", distanceKm: 90, durationMinutes: 105, basePrice: 280, vehicleType: "minibus", amenities: [], stops: [] },
  { name: "Kitui–Kabati Shuttle", origin: "Kitui Town", destination: "Kabati", distanceKm: 50, durationMinutes: 60, basePrice: 180, vehicleType: "matatu", amenities: [], stops: [] },
  { name: "Kitui–Zombe Link", origin: "Kitui Town", destination: "Zombe", distanceKm: 45, durationMinutes: 55, basePrice: 170, vehicleType: "matatu", amenities: [], stops: [] },
  { name: "Kitui–Mulango Connect", origin: "Kitui Town", destination: "Mulango", distanceKm: 30, durationMinutes: 40, basePrice: 120, vehicleType: "matatu", amenities: [], stops: [] },

  // ── Mwingi routes ─────────────────────────────────────────
  { name: "Mwingi–Nairobi Express", origin: "Mwingi", destination: "Nairobi", distanceKm: 230, durationMinutes: 270, basePrice: 850, vehicleType: "bus", amenities: ["ac"], stops: ["Machakos"] },
  { name: "Mwingi–Garissa Route", origin: "Mwingi", destination: "Garissa", distanceKm: 185, durationMinutes: 240, basePrice: 700, vehicleType: "bus", amenities: ["ac"], stops: [] },
  { name: "Mwingi–Embu Connect", origin: "Mwingi", destination: "Embu", distanceKm: 130, durationMinutes: 150, basePrice: 480, vehicleType: "minibus", amenities: [], stops: [] },

  // ── Mutomo routes ─────────────────────────────────────────
  { name: "Mutomo–Kibwezi Shuttle", origin: "Mutomo", destination: "Kibwezi", distanceKm: 90, durationMinutes: 110, basePrice: 300, vehicleType: "matatu", amenities: [], stops: [] },
  { name: "Mutomo–Nairobi Express", origin: "Mutomo", destination: "Nairobi", distanceKm: 280, durationMinutes: 330, basePrice: 950, vehicleType: "bus", amenities: ["ac"], stops: ["Kibwezi", "Machakos"] },
  { name: "Mutomo–Mombasa Coastal", origin: "Mutomo", destination: "Mombasa", distanceKm: 350, durationMinutes: 420, basePrice: 1100, vehicleType: "bus", amenities: ["ac", "wifi"], stops: ["Kibwezi", "Voi"] },
  { name: "Mutomo–Ikutha Link", origin: "Mutomo", destination: "Ikutha", distanceKm: 40, durationMinutes: 50, basePrice: 150, vehicleType: "matatu", amenities: [], stops: [] },

  // ── Kibwezi ───────────────────────────────────────────────
  { name: "Kibwezi–Kitui Connect", origin: "Kibwezi", destination: "Kitui", distanceKm: 100, durationMinutes: 120, basePrice: 350, vehicleType: "minibus", amenities: [], stops: ["Mutomo"] },
];

export const seedRoutes = internalMutation({
  args: {},
  handler: async (ctx) => {
    // Check if already seeded
    const existing = await ctx.db.query("routes").first();
    if (existing) {
      console.log("Routes already seeded — skipping.");
      return { skipped: true, count: 0 };
    }

    const now = Date.now();
    let count = 0;

    for (const r of KITUI_ROUTES) {
      await ctx.db.insert("routes", {
        name: r.name,
        origin: r.origin,
        destination: r.destination,
        stops: r.stops,
        distanceKm: r.distanceKm,
        durationMinutes: r.durationMinutes,
        basePrice: r.basePrice,
        vehicleType: r.vehicleType,
        amenities: r.amenities,
        isActive: true,
        createdBy: "seed",
        createdAt: now,
        updatedAt: now,
      });
      count++;
    }

    console.log(`✅ Seeded ${count} routes.`);
    return { skipped: false, count };
  },
});

/** Force re-seed (clears existing routes first — use carefully) */
export const reseedRoutes = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("routes").collect();
    for (const r of existing) await ctx.db.delete(r._id);

    const now = Date.now();
    let count = 0;

    for (const r of KITUI_ROUTES) {
      await ctx.db.insert("routes", {
        name: r.name,
        origin: r.origin,
        destination: r.destination,
        stops: r.stops,
        distanceKm: r.distanceKm,
        durationMinutes: r.durationMinutes,
        basePrice: r.basePrice,
        vehicleType: r.vehicleType,
        amenities: r.amenities,
        isActive: true,
        createdBy: "seed",
        createdAt: now,
        updatedAt: now,
      });
      count++;
    }

    return { count };
  },
});
