// app/(public)/routes/page.tsx
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { Navbar } from "@/components/landing/navbar";
import RoutesClient from "./RoutesClient";

export const metadata = {
  title: "Routes | Kitui Travellers",
  description: "Browse available routes from Kitui to major towns across Kenya",
};

export default function RoutesPage() {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {/* pt-16 pushes content below the fixed h-16 navbar */}
      <main className="pt-16">
        <Suspense fallback={
          <div className="flex items-center justify-center min-h-[60vh]">
            <Loader2 className="size-6 text-primary animate-spin" />
          </div>
        }>
          <RoutesClient />
        </Suspense>
      </main>
    </div>
  );
}