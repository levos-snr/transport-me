import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Bus, Shield, Clock, Users } from "lucide-react";

export default function AboutPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 container mx-auto px-4 py-12">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl font-bold mb-6">About Kitui Travellers</h1>
          
          <div className="prose prose-lg mb-12">
            <p className="text-gray-600 text-lg">
              Kitui Travellers is a leading transport company providing safe, reliable, and 
              comfortable passenger services across major towns in Kenya. With years of experience 
              in the transport industry, we are committed to delivering exceptional service to 
              our customers.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 mb-12">
            <Card>
              <CardHeader>
                <Shield className="h-8 w-8 text-blue-600 mb-2" />
                <CardTitle>Safety First</CardTitle>
                <CardDescription>
                  Your safety is our top priority. All our vehicles are regularly maintained 
                  and our drivers are highly trained professionals.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Clock className="h-8 w-8 text-green-600 mb-2" />
                <CardTitle>Punctuality</CardTitle>
                <CardDescription>
                  We understand the importance of time. Our schedules are designed to ensure 
                  you reach your destination on time, every time.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Bus className="h-8 w-8 text-purple-600 mb-2" />
                <CardTitle>Comfort</CardTitle>
                <CardDescription>
                  Travel in comfort with our modern fleet equipped with air conditioning, 
                  comfortable seats, and entertainment systems.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <Users className="h-8 w-8 text-orange-600 mb-2" />
                <CardTitle>Customer Service</CardTitle>
                <CardDescription>
                  Our dedicated customer service team is available 24/7 to assist you with 
                  any queries or concerns.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Our Mission</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600">
                To provide safe, reliable, and affordable transportation services while 
                maintaining the highest standards of customer satisfaction and service excellence.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
}

