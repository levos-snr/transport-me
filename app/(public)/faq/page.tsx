"use client";

import Link from "next/link";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { HelpCircle } from "lucide-react";

const faqs = [
  {
    question: "How do I book a ticket?",
    answer: "You can book a ticket online by selecting your route, choosing a schedule, entering passenger details, and completing payment. You'll receive a unique booking code for verification.",
  },
  {
    question: "What payment methods are accepted?",
    answer: "We accept M-Pesa, credit/debit cards, and cash payments at our terminals.",
  },
  {
    question: "Can I cancel my booking?",
    answer: "Yes, you can cancel your booking. Full refund is available if cancelled more than 24 hours before departure. Partial refund (50%) for cancellations 12-24 hours before. No refund for cancellations less than 12 hours before departure.",
  },
  {
    question: "How do I get my ticket?",
    answer: "After successful payment, you'll receive a booking code via email and SMS. You can also download your ticket as a PDF from your dashboard.",
  },
  {
    question: "What if I miss my bus?",
    answer: "If you miss your scheduled departure, please contact our customer service immediately. We may be able to reschedule you to the next available trip, subject to availability.",
  },
  {
    question: "Are there discounts available?",
    answer: "Yes, we offer promotional codes and discounts. Check our promotions page or subscribe to our newsletter for updates.",
  },
  {
    question: "Can I change my booking?",
    answer: "Booking changes are subject to availability and may incur additional charges. Please contact customer service for assistance.",
  },
  {
    question: "What amenities are available?",
    answer: "Our vehicles are equipped with air conditioning, comfortable seats, and entertainment systems. Specific amenities vary by route and vehicle type.",
  },
];

export default function FAQPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="max-w-3xl mx-auto">
          <div className="text-center mb-12">
            <HelpCircle className="h-12 w-12 text-blue-600 mx-auto mb-4" />
            <h1 className="text-4xl font-bold mb-4">Frequently Asked Questions</h1>
            <p className="text-gray-600">
              Find answers to common questions about booking, payments, and travel with us.
            </p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{faq.question}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card className="mt-8">
            <CardHeader>
              <CardTitle>Still have questions?</CardTitle>
              <CardDescription>
                Can't find the answer you're looking for? Please contact our friendly customer service team.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/contact">
                <Button>Contact Us</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}

