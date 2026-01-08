import { mutation } from "./_generated/server";
import { v } from "convex/values";

/**
 * Seed routes for Kitui Travellers
 * Run this mutation once to populate the database with production routes
 * This is a public mutation accessible to admins
 */
export const seedRoutes = mutation({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    
    const routes = [
      // MAJOR INTERCOUNTY ROUTES FROM KITUI
      
      // Kitui → Nairobi
      {
        origin: "Kitui",
        destination: "Nairobi",
        distance: 180,
        duration: 210, // 3.5 hours in minutes
        fare: 650,
        stops: ["Machakos", "Athi River"],
        amenities: ["AC", "WiFi", "USB Charging", "Reclining Seats"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Nairobi CBD",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        origin: "Kitui",
        destination: "Nairobi",
        distance: 180,
        duration: 240, // 4 hours via Mwingi-Thika
        fare: 700,
        stops: ["Mwingi", "Thika"],
        amenities: ["AC", "WiFi", "USB Charging"],
        vehicleType: "bus" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Nairobi CBD",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui → Mombasa
      {
        origin: "Kitui",
        destination: "Mombasa",
        distance: 430,
        duration: 360, // 6 hours
        fare: 1100,
        stops: ["Kibwezi", "Mtito Andei", "Voi", "Mariakani"],
        amenities: ["AC", "WiFi", "USB Charging", "Reclining Seats", "Entertainment"],
        vehicleType: "bus" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Mombasa Main Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      {
        origin: "Kitui",
        destination: "Mombasa",
        distance: 300,
        duration: 300, // 5 hours via new highway
        fare: 1000,
        stops: ["Kibwezi", "Voi"],
        amenities: ["AC", "WiFi", "USB Charging"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Mombasa Main Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui → Machakos
      {
        origin: "Kitui",
        destination: "Machakos",
        distance: 90,
        duration: 90, // 1.5 hours
        fare: 300,
        stops: ["Matinyani"],
        amenities: ["AC", "USB Charging"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Machakos Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui → Embu
      {
        origin: "Kitui",
        destination: "Embu",
        distance: 120,
        duration: 120, // 2 hours
        fare: 400,
        stops: ["Mwingi"],
        amenities: ["AC", "USB Charging"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Embu Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui → Thika
      {
        origin: "Kitui",
        destination: "Thika",
        distance: 150,
        duration: 150, // 2.5 hours
        fare: 450,
        stops: ["Mwingi"],
        amenities: ["AC", "USB Charging"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Thika Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui → Garissa
      {
        origin: "Kitui",
        destination: "Garissa",
        distance: 320,
        duration: 300, // 5 hours
        fare: 800,
        stops: ["Mwingi", "Mbondoni Junction"],
        amenities: ["AC", "USB Charging"],
        vehicleType: "bus" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Garissa Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui → Meru
      {
        origin: "Kitui",
        destination: "Meru",
        distance: 230,
        duration: 240, // 4 hours
        fare: 700,
        stops: ["Embu", "Thika"],
        amenities: ["AC", "WiFi", "USB Charging"],
        vehicleType: "bus" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Meru Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui → Nyeri
      {
        origin: "Kitui",
        destination: "Nyeri",
        distance: 200,
        duration: 210, // 3.5 hours
        fare: 600,
        stops: ["Embu"],
        amenities: ["AC", "USB Charging"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Nyeri Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui → Isiolo
      {
        origin: "Kitui",
        destination: "Isiolo",
        distance: 280,
        duration: 300, // 5 hours
        fare: 900,
        stops: ["Mwingi", "Garissa"],
        amenities: ["AC", "USB Charging"],
        vehicleType: "bus" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Isiolo Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui → Eldoret
      {
        origin: "Kitui",
        destination: "Eldoret",
        distance: 480,
        duration: 420, // 7 hours
        fare: 1200,
        stops: ["Nairobi", "Nakuru"],
        amenities: ["AC", "WiFi", "USB Charging", "Reclining Seats", "Entertainment"],
        vehicleType: "bus" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Eldoret Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui → Kisumu
      {
        origin: "Kitui",
        destination: "Kisumu",
        distance: 520,
        duration: 480, // 8 hours
        fare: 1300,
        stops: ["Nairobi", "Nakuru"],
        amenities: ["AC", "WiFi", "USB Charging", "Reclining Seats", "Entertainment"],
        vehicleType: "bus" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Kisumu Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui → Nakuru
      {
        origin: "Kitui",
        destination: "Nakuru",
        distance: 350,
        duration: 300, // 5 hours
        fare: 900,
        stops: ["Nairobi"],
        amenities: ["AC", "WiFi", "USB Charging"],
        vehicleType: "bus" as const,
        departureLocation: "Kitui Bus Station",
        arrivalLocation: "Nakuru Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // MAJOR INTRACOUNTY ROUTES (WITHIN KITUI COUNTY)
      
      // Kitui Town → Mwingi
      {
        origin: "Kitui Town",
        destination: "Mwingi",
        distance: 80,
        duration: 90, // 1.5 hours
        fare: 300,
        stops: [],
        amenities: ["AC"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Town Bus Station",
        arrivalLocation: "Mwingi Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui Town → Mutomo
      {
        origin: "Kitui Town",
        destination: "Mutomo",
        distance: 100,
        duration: 90, // 1.5 hours
        fare: 400,
        stops: [],
        amenities: ["AC"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Town Bus Station",
        arrivalLocation: "Mutomo Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui Town → Ikutha
      {
        origin: "Kitui Town",
        destination: "Ikutha",
        distance: 90,
        duration: 75, // 1.25 hours
        fare: 350,
        stops: [],
        amenities: ["AC"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Town Bus Station",
        arrivalLocation: "Ikutha Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui Town → Kyuso
      {
        origin: "Kitui Town",
        destination: "Kyuso",
        distance: 60,
        duration: 60, // 1 hour
        fare: 250,
        stops: [],
        amenities: ["AC"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Town Bus Station",
        arrivalLocation: "Kyuso Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui Town → Migwani
      {
        origin: "Kitui Town",
        destination: "Migwani",
        distance: 45,
        duration: 45, // 45 minutes
        fare: 200,
        stops: ["Kabati"],
        amenities: ["AC"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Town Bus Station",
        arrivalLocation: "Migwani Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui Town → Kabati
      {
        origin: "Kitui Town",
        destination: "Kabati",
        distance: 35,
        duration: 40, // 40 minutes
        fare: 150,
        stops: [],
        amenities: ["AC"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Town Bus Station",
        arrivalLocation: "Kabati Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui Town → Zombe
      {
        origin: "Kitui Town",
        destination: "Zombe",
        distance: 40,
        duration: 45, // 45 minutes
        fare: 180,
        stops: [],
        amenities: ["AC"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Town Bus Station",
        arrivalLocation: "Zombe Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kitui Town → Mulango
      {
        origin: "Kitui Town",
        destination: "Mulango",
        distance: 25,
        duration: 30, // 30 minutes
        fare: 120,
        stops: [],
        amenities: ["AC"],
        vehicleType: "matatu" as const,
        departureLocation: "Kitui Town Bus Station",
        arrivalLocation: "Mulango Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // From Mwingi
      {
        origin: "Mwingi",
        destination: "Nairobi",
        distance: 200,
        duration: 240, // 4 hours via Thika
        fare: 600,
        stops: ["Thika"],
        amenities: ["AC", "WiFi", "USB Charging"],
        vehicleType: "matatu" as const,
        departureLocation: "Mwingi Bus Station",
        arrivalLocation: "Nairobi CBD",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      {
        origin: "Mwingi",
        destination: "Garissa",
        distance: 240,
        duration: 240, // 4 hours
        fare: 700,
        stops: ["Mbondoni Junction"],
        amenities: ["AC", "USB Charging"],
        vehicleType: "bus" as const,
        departureLocation: "Mwingi Bus Station",
        arrivalLocation: "Garissa Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      {
        origin: "Mwingi",
        destination: "Embu",
        distance: 100,
        duration: 90, // 1.5 hours
        fare: 350,
        stops: [],
        amenities: ["AC"],
        vehicleType: "matatu" as const,
        departureLocation: "Mwingi Bus Station",
        arrivalLocation: "Embu Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // From Mutomo
      {
        origin: "Mutomo",
        destination: "Kibwezi",
        distance: 50,
        duration: 60, // 1 hour (new highway)
        fare: 250,
        stops: [],
        amenities: ["AC"],
        vehicleType: "matatu" as const,
        departureLocation: "Mutomo Bus Station",
        arrivalLocation: "Kibwezi Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      {
        origin: "Mutomo",
        destination: "Nairobi",
        distance: 250,
        duration: 240, // 4 hours via Kibwezi
        fare: 700,
        stops: ["Kibwezi"],
        amenities: ["AC", "WiFi", "USB Charging"],
        vehicleType: "matatu" as const,
        departureLocation: "Mutomo Bus Station",
        arrivalLocation: "Nairobi CBD",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      {
        origin: "Mutomo",
        destination: "Mombasa",
        distance: 380,
        duration: 360, // 6 hours
        fare: 1000,
        stops: ["Kibwezi", "Voi"],
        amenities: ["AC", "WiFi", "USB Charging"],
        vehicleType: "bus" as const,
        departureLocation: "Mutomo Bus Station",
        arrivalLocation: "Mombasa Main Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      {
        origin: "Mutomo",
        destination: "Ikutha",
        distance: 30,
        duration: 30, // 30 minutes
        fare: 150,
        stops: [],
        amenities: ["AC"],
        vehicleType: "matatu" as const,
        departureLocation: "Mutomo Bus Station",
        arrivalLocation: "Ikutha Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
      
      // Kibwezi → Kitui (new highway route)
      {
        origin: "Kibwezi",
        destination: "Kitui",
        distance: 80,
        duration: 60, // 1 hour (new highway)
        fare: 450,
        stops: ["Mutomo"],
        amenities: ["AC", "USB Charging"],
        vehicleType: "matatu" as const,
        departureLocation: "Kibwezi Bus Station",
        arrivalLocation: "Kitui Bus Station",
        isActive: true,
        createdAt: now,
        updatedAt: now,
      },
    ];
    
    // Insert all routes with schema validation
    const insertedIds = [];
    let skipped = 0;
    
    for (const route of routes) {
      try {
        // Ensure all required fields are present and match schema exactly
        const routeData = {
          origin: route.origin,
          destination: route.destination,
          distance: route.distance,
          duration: route.duration,
          fare: route.fare,
          stops: Array.isArray(route.stops) ? route.stops : [],
          amenities: Array.isArray(route.amenities) ? route.amenities : [],
          isActive: route.isActive !== undefined ? route.isActive : true,
          vehicleType: route.vehicleType || undefined,
          departureLocation: route.departureLocation || undefined,
          arrivalLocation: route.arrivalLocation || undefined,
          createdAt: route.createdAt || now,
          updatedAt: route.updatedAt || now,
        };
        
        const id = await ctx.db.insert("routes", routeData);
        insertedIds.push(id);
      } catch (error) {
        console.error("Error inserting route:", route.origin, "→", route.destination, error);
        skipped++;
      }
    }
    
    return {
      success: true,
      count: insertedIds.length,
      skipped,
      message: `Successfully seeded ${insertedIds.length} routes${skipped > 0 ? `, ${skipped} skipped` : ""}`,
    };
  },
});

