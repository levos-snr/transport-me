"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  HelpCircle, 
  BookOpen, 
  CreditCard, 
  Calendar, 
  Phone, 
  Mail,
  MessageCircle,
  Search
} from "lucide-react";
import Link from "next/link";

const helpCategories = [
  {
    title: "Getting Started",
    icon: BookOpen,
    items: [
      "How to create an account",
      "How to book a ticket",
      "Understanding booking codes",
      "Payment methods",
    ],
  },
  {
    title: "Booking Management",
    icon: Calendar,
    items: [
      "How to cancel a booking",
      "Modifying bookings",
      "Multiple passenger bookings",
      "Using promo codes",
    ],
  },
  {
    title: "Payments",
    icon: CreditCard,
    items: [
      "Accepted payment methods",
      "M-Pesa payment guide",
      "Refund policy",
      "Payment issues",
    ],
  },
  {
    title: "Account & Profile",
    icon: HelpCircle,
    items: [
      "Updating profile information",
      "Changing password",
      "Notification preferences",
      "Account security",
    ],
  },
];

const faqs = [
  {
    question: "How do I book a ticket?",
    answer: "Navigate to the Routes page, select your desired route, choose a date and schedule, fill in passenger details, and complete payment.",
  },
  {
    question: "Can I cancel my booking?",
    answer: "Yes, you can cancel bookings from your dashboard. Cancellation policies may apply depending on the time before departure.",
  },
  {
    question: "What payment methods are accepted?",
    answer: "We accept M-Pesa, credit/debit cards, and mobile wallets. All payments are processed securely.",
  },
  {
    question: "How do I use a promo code?",
    answer: "Enter your promo code during the booking process in the payment step. Valid codes will automatically apply discounts.",
  },
  {
    question: "What if I lose my booking code?",
    answer: "You can search for your booking using the booking code lookup feature in your dashboard or contact support.",
  },
  {
    question: "Can I book for multiple passengers?",
    answer: "Yes, you can book for up to 5 passengers in a single booking. Fill in details for each passenger during booking.",
  },
];

export default function HelpPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b bg-card">
        <div className="container mx-auto px-4 py-12">
          <div className="max-w-3xl mx-auto text-center">
            <h1 className="text-4xl font-bold mb-4">Help Center</h1>
            <p className="text-muted-foreground text-lg">
              Find answers to common questions and get support
            </p>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {/* Search */}
        <Card className="mb-12 max-w-2xl mx-auto">
          <CardContent className="pt-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search for help..."
                className="w-full pl-10 pr-4 py-3 rounded-md border border-border bg-background text-foreground"
              />
            </div>
          </CardContent>
        </Card>

        {/* Help Categories */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          {helpCategories.map((category) => {
            const Icon = category.icon;
            return (
              <Card key={category.title} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <Icon className="h-6 w-6 text-primary" />
                    <CardTitle>{category.title}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2">
                    {category.items.map((item) => (
                      <li key={item} className="text-sm text-muted-foreground flex items-start gap-2">
                        <span className="text-primary mt-1">•</span>
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* FAQs */}
        <div className="max-w-3xl mx-auto mb-12">
          <h2 className="text-2xl font-bold mb-6">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {faqs.map((faq, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{faq.question}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground">{faq.answer}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Contact Support */}
        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Still Need Help?</CardTitle>
            <CardDescription>
              Contact our support team for assistance
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <Link href="/contact">
                <Button variant="outline" className="w-full">
                  <Mail className="h-4 w-4 mr-2" />
                  Email Support
                </Button>
              </Link>
              <Button variant="outline" className="w-full">
                <Phone className="h-4 w-4 mr-2" />
                Call Support
              </Button>
            </div>
            <div className="mt-4">
              <Button variant="outline" className="w-full">
                <MessageCircle className="h-4 w-4 mr-2" />
                Live Chat
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

