import Link from "next/link";
import { Bus, Mail, Phone, MapPin, Facebook, Twitter, Instagram } from "lucide-react";
import { CONTACT_INFO, SOCIAL_MEDIA } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="bg-gray-900 text-white mt-auto">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Company Info */}
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Bus className="h-6 w-6" />
              <span className="text-xl font-bold">Kitui Travellers</span>
            </div>
            <p className="text-gray-400 mb-4">
              Your trusted partner for safe and comfortable travel across Kenya.
            </p>
            <div className="flex gap-4">
              <a href={SOCIAL_MEDIA.FACEBOOK} target="_blank" rel="noopener noreferrer">
                <Facebook className="h-5 w-5 hover:text-blue-400" />
              </a>
              <a href={SOCIAL_MEDIA.TWITTER} target="_blank" rel="noopener noreferrer">
                <Twitter className="h-5 w-5 hover:text-blue-400" />
              </a>
              <a href={SOCIAL_MEDIA.INSTAGRAM} target="_blank" rel="noopener noreferrer">
                <Instagram className="h-5 w-5 hover:text-pink-400" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold mb-4">Quick Links</h3>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/routes" className="hover:text-white">
                  View Routes
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-white">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-white">
                  Contact
                </Link>
              </li>
              <li>
                <Link href="/faq" className="hover:text-white">
                  FAQ
                </Link>
              </li>
              <li>
                <Link href="/help" className="hover:text-white">
                  Help
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/terms" className="hover:text-white">
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link href="/privacy" className="hover:text-white">
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link href="/refund-policy" className="hover:text-white">
                  Refund Policy
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="font-semibold mb-4">Contact Us</h3>
            <ul className="space-y-3 text-gray-400">
              <li className="flex items-center gap-2">
                <Phone className="h-4 w-4" />
                <a href={`tel:${CONTACT_INFO.PHONE}`} className="hover:text-white">
                  {CONTACT_INFO.PHONE}
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="h-4 w-4" />
                <a href={`mailto:${CONTACT_INFO.EMAIL}`} className="hover:text-white">
                  {CONTACT_INFO.EMAIL}
                </a>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="h-4 w-4 mt-1" />
                <span>{CONTACT_INFO.ADDRESS}</span>
              </li>
              <li className="text-sm mt-4">
                <p>{CONTACT_INFO.BUSINESS_HOURS}</p>
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; {new Date().getFullYear()} Kitui Travellers. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}

