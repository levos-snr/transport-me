// Internationalization support
export type Language = "en" | "sw";

export const translations = {
  en: {
    // Navigation
    home: "Home",
    routes: "Routes",
    book: "Book Now",
    signIn: "Sign In",
    signOut: "Sign Out",
    dashboard: "Dashboard",
    
    // Booking
    selectDate: "Select Travel Date",
    selectSchedule: "Select Departure Time",
    passengerDetails: "Passenger Details",
    paymentMethod: "Payment Method",
    bookingConfirmed: "Booking Confirmed!",
    bookingCode: "Booking Code",
    
    // Common
    loading: "Loading...",
    save: "Save",
    cancel: "Cancel",
    continue: "Continue",
    back: "Back",
    search: "Search",
  },
  sw: {
    // Navigation
    home: "Nyumbani",
    routes: "Njia",
    book: "Nunua Sasa",
    signIn: "Ingia",
    signOut: "Toka",
    dashboard: "Dashibodi",
    
    // Booking
    selectDate: "Chagua Tarehe ya Safari",
    selectSchedule: "Chagua Muda wa Kuondoka",
    passengerDetails: "Maelezo ya Abiria",
    paymentMethod: "Njia ya Malipo",
    bookingConfirmed: "Nunua Imethibitishwa!",
    bookingCode: "Nambari ya Kununua",
    
    // Common
    loading: "Inapakia...",
    save: "Hifadhi",
    cancel: "Ghairi",
    continue: "Endelea",
    back: "Rudi",
    search: "Tafuta",
  },
};

let currentLanguage: Language = "en";

export function setLanguage(lang: Language) {
  currentLanguage = lang;
  if (typeof window !== "undefined") {
    localStorage.setItem("language", lang);
  }
}

export function getLanguage(): Language {
  if (typeof window !== "undefined") {
    const stored = localStorage.getItem("language") as Language;
    if (stored && (stored === "en" || stored === "sw")) {
      return stored;
    }
  }
  return currentLanguage;
}

export function t(key: keyof typeof translations.en): string {
  const lang = getLanguage();
  return translations[lang][key] || translations.en[key] || key;
}

// Format currency in KES
export function formatCurrency(amount: number): string {
  return `KES ${amount.toLocaleString()}`;
}

// Format date based on language
export function formatDate(date: string | Date, lang: Language = getLanguage()): string {
  const d = typeof date === "string" ? new Date(date) : date;
  if (lang === "sw") {
    return d.toLocaleDateString("sw-KE");
  }
  return d.toLocaleDateString("en-KE");
}

