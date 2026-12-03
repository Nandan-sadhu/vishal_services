import React from 'react';
import { 
  Printer, 
  Phone, 
  Mail, 
  MapPin, 
  Clock, 
  ShieldCheck, 
  ExternalLink, 
  FileCheck, 
  CheckCircle2, 
  Lock
} from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-brand-navyDark text-slate-300 border-t border-slate-800">
      {/* Upper Footer: Highlights */}
      <div className="border-b border-slate-800/80 bg-slate-950/60 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-blue-900/40 text-blue-400 flex items-center justify-center flex-shrink-0">
              <Printer className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Industrial High-Speed Printing</h4>
              <p className="text-xs text-slate-400 mt-0.5">Heavy-duty Xerox machines for crisp & clear prints</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-emerald-900/40 text-emerald-400 flex items-center justify-center flex-shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Strict Privacy & Security</h4>
              <p className="text-xs text-slate-400 mt-0.5">Your files are encrypted & auto-deleted after service</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-amber-900/40 text-amber-400 flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Fast Turnaround Time</h4>
              <p className="text-xs text-slate-400 mt-0.5">Instant printing, photo shoots & online form assistance</p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-indigo-900/40 text-indigo-400 flex items-center justify-center flex-shrink-0">
              <FileCheck className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-semibold text-white text-sm">Authorized Services</h4>
              <p className="text-xs text-slate-400 mt-0.5">Assistance with official portals, BBPS & AEPS banking</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          
          {/* Brand Info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-600 flex items-center justify-center text-white shadow-md">
                <Printer className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-2xl text-white tracking-tight">
                VISHAL <span className="text-blue-400">SERVICES</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Your dependable neighborhood digital service center. We make document printing, scanning, Xerox, Aadhaar assistance, bill payments, and online application filling simple, fast, and accessible for everyone.
            </p>
            
            <div className="pt-2 text-xs text-slate-400 space-y-1">
              <p className="font-semibold text-slate-300">Authorized Banking & Assistance Partner:</p>
              <p>Operating as an authorized business correspondent partner for AEPS cash withdrawal and official bill payment network provider.</p>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 tracking-wide uppercase">Quick Links</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="/" className="hover:text-blue-400 transition-colors">Home Page</a>
              </li>
              <li>
                <a href="/about" className="hover:text-blue-400 transition-colors">About Vishal Services</a>
              </li>
              <li>
                <a href="/services" className="hover:text-blue-400 transition-colors">All 30+ Services</a>
              </li>
              <li>
                <a href="/upload" className="text-blue-400 font-medium hover:text-blue-300 transition-colors flex items-center gap-1">
                  <span>Document Drop Portal</span>
                </a>
              </li>
              <li>
                <a href="/track" className="hover:text-blue-400 transition-colors">Track Request Status</a>
              </li>
              <li>
                <a href="/contact" className="hover:text-blue-400 transition-colors">Contact & Location</a>
              </li>
            </ul>
          </div>

          {/* Services Category */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 tracking-wide uppercase">Key Categories</h4>
            <ul className="space-y-2.5 text-sm">
              <li>
                <a href="/services#xerox-printing" className="hover:text-blue-400 transition-colors">Photocopy & Document Printing</a>
              </li>
              <li>
                <a href="/services#xerox-printing" className="hover:text-blue-400 transition-colors">Instant Passport Photos</a>
              </li>
              <li>
                <a href="/services#aadhaar-services" className="hover:text-blue-400 transition-colors">Aadhaar Card Download & PVC</a>
              </li>
              <li>
                <a href="/services#banking-financial" className="hover:text-blue-400 transition-colors">Aadhaar Cash Withdrawal (AEPS)</a>
              </li>
              <li>
                <a href="/services#bill-payments" className="hover:text-blue-400 transition-colors">Electricity & Utility Bills</a>
              </li>
              <li>
                <a href="/services#online-government" className="hover:text-blue-400 transition-colors">PAN, Voter ID & Exam Forms</a>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-white font-semibold text-sm mb-4 tracking-wide uppercase">Center Details</h4>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-blue-400 flex-shrink-0 mt-1" />
                <p className="text-slate-400 text-xs leading-relaxed">
                  Shop No - G27 KailashDham Hill View Colony Dimna Road Mango Near Suman Hotel Jamshedpur Jharkhand - 831018
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <a href="tel:+919334930996" className="hover:text-white text-slate-300 font-medium">
                  +91 9334930996
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-blue-400 flex-shrink-0" />
                <a href="mailto:poonamdevi25@gmail.com" className="hover:text-white text-slate-300 text-xs">
                  poonamdevi25@gmail.com
                </a>
              </div>

              <div className="flex items-start gap-2.5 pt-1">
                <Clock className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                <div className="text-xs text-slate-400">
                  <p className="text-slate-300 font-medium">Monday – Sunday: 8:30 AM – 9:00 PM</p>
                  <p>All 7 Days Open</p>
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Disclaimer & Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-slate-800 text-xs text-slate-500 flex flex-col md:flex-row justify-between items-center gap-4">
          <p>
            &copy; {currentYear} <strong className="text-slate-400">VISHAL SERVICES</strong>. All rights reserved. Commercial Digital Service & Document Printing Center.
          </p>

          <div className="flex items-center gap-6">
            <a href="/about" className="hover:text-slate-300 transition-colors">Privacy & Retention Policy</a>
            <span>&bull;</span>
            <a href="/contact" className="hover:text-slate-300 transition-colors">Help & Support</a>
            <span>&bull;</span>
            <a href="/admin/login" className="hover:text-blue-400 flex items-center gap-1 transition-colors">
              <Lock className="w-3 h-3" />
              <span>Admin Dashboard</span>
            </a>
          </div>
        </div>

        {/* Developer Credit */}
        <div className="mt-5 pt-4 border-t border-slate-800/60 text-[11px] text-slate-500 flex flex-col sm:flex-row justify-center items-center gap-1 sm:gap-3 text-center">
          <span>
            Developed by <strong className="text-slate-300">Nandan Sadhu</strong>
          </span>
          <span className="hidden sm:inline">&bull;</span>
          <a
            href="mailto:nandansadhu2000@gmail.com"
            className="text-blue-400 hover:text-blue-300 transition-colors"
          >
            nandansadhu2000@gmail.com
          </a>
        </div>

      </div>
    </footer>
  );
}
