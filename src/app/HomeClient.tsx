'use client';

import React, { useState } from 'react';
import {
  UploadCloud,
  Printer,
  Copy,
  ShieldCheck,
  Zap,
  Clock,
  PhoneCall,
  MessageCircle,
  FileCheck2,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  MapPin,
  HelpCircle,
  Users,
  Award,
  Layers,
  ChevronRight,
} from 'lucide-react';
import { ServiceItem } from '@/lib/types';
import ServiceCard from '@/components/ServiceCard';
import ServiceModal from '@/components/ServiceModal';

interface HomeClientProps {
  popularServices: ServiceItem[];
}

export default function HomeClient({ popularServices }: HomeClientProps) {
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  const categories = [
    { id: 'all', name: 'All Popular' },
    { id: 'xerox-printing', name: 'Xerox & Printing' },
    { id: 'aadhaar-services', name: 'Aadhaar Assistance' },
    { id: 'banking-financial', name: 'Banking & Cash' },
    { id: 'bill-payments', name: 'Bill Payments' },
    { id: 'online-government', name: 'Govt & Job Forms' },
  ];

  const [activeCategory, setActiveCategory] = useState('all');

  const filteredServices =
    activeCategory === 'all'
      ? popularServices
      : popularServices.filter((s) => s.category === activeCategory);

  return (
    <div className="space-y-16 sm:space-y-24 pb-16">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-brand-navyDark via-brand-navy to-slate-900 text-white pt-12 pb-20 sm:pt-20 sm:pb-28">
        {/* Subtle Background Glows */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-blue-600/20 rounded-full blur-[120px] pointer-events-none" />
        <div className="absolute top-10 right-10 w-72 h-72 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              
              {/* Trust Pill */}
              <div className="inline-flex items-center gap-2 bg-blue-900/60 border border-blue-700/50 text-blue-200 px-3.5 py-1.5 rounded-full text-xs font-semibold backdrop-blur-md">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>Trusted Digital Center in Your City</span>
                <span className="w-1.5 h-1.5 rounded-full bg-blue-400"></span>
                <span>Fast & Dependable</span>
              </div>

              {/* Main Headline */}
              <h1 className="text-3xl sm:text-5xl lg:text-5xl font-extrabold tracking-tight leading-[1.15]">
                <span className="text-white">VISHAL SERVICES &ndash;</span> <br />
                <span className="bg-gradient-to-r from-blue-400 via-sky-300 to-indigo-300 bg-clip-text text-transparent">
                  Your One-Stop Digital Service Destination
                </span>
              </h1>

              {/* Subheading */}
              <p className="text-slate-300 text-base sm:text-lg max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Xerox, Printing, Aadhaar Assistance, Bill Payments, Ticket Booking and More &ndash; All Your Digital Needs Under One Roof.
              </p>

              {/* CTAs */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4">
                <a
                  href="/upload"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold px-7 py-4 rounded-xl text-base shadow-xl shadow-blue-600/30 hover:shadow-blue-600/50 hover:scale-[1.02] transition-all"
                >
                  <UploadCloud className="w-5 h-5 animate-bounce-subtle" />
                  <span>Upload Your Documents</span>
                </a>

                <a
                  href="/services"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white border border-white/20 font-semibold px-6 py-4 rounded-xl text-base backdrop-blur-md transition-all hover:scale-[1.02]"
                >
                  <span>Explore Our Services</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              {/* Quick Trust Highlights */}
              <div className="pt-6 border-t border-slate-800/80 grid grid-cols-3 gap-4 text-center lg:text-left">
                <div>
                  <div className="text-2xl font-extrabold text-white">30+</div>
                  <div className="text-xs text-slate-400 mt-0.5">Online & Print Services</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-blue-400">10 Min</div>
                  <div className="text-xs text-slate-400 mt-0.5">Instant Turnaround</div>
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-emerald-400">100%</div>
                  <div className="text-xs text-slate-400 mt-0.5">Secure Document Privacy</div>
                </div>
              </div>
            </div>

            {/* Right Visual Card - Document Drop Interactive Spotlight */}
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-md bg-gradient-to-b from-slate-800/90 to-slate-900/90 rounded-3xl p-6 sm:p-7 border border-slate-700/80 shadow-2xl backdrop-blur-xl">
                
                {/* Floating badge */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-700/80">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse"></div>
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300">
                      Live Document Drop Portal
                    </span>
                  </div>
                  <span className="text-[11px] bg-blue-500/20 text-blue-300 px-2 py-0.5 rounded font-mono">
                    No Email Needed
                  </span>
                </div>

                {/* Drop Portal Quick Demo Box */}
                <div className="my-5 border-2 border-dashed border-blue-500/40 rounded-2xl p-6 bg-blue-950/30 text-center hover:border-blue-400 transition-colors">
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center mx-auto mb-3 shadow-lg shadow-blue-600/30">
                    <UploadCloud className="w-7 h-7" />
                  </div>
                  <h3 className="text-base font-bold text-white mb-1">
                    Don&apos;t Know How to Email?
                  </h3>
                  <p className="text-xs text-slate-300 leading-relaxed max-w-xs mx-auto">
                    Simply drop your PDF, Word file, or photo here. Vishal Services receives it directly with your phone number and instructions!
                  </p>
                  <a
                    href="/upload"
                    className="mt-4 inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-4 py-2 rounded-lg transition-colors shadow-sm"
                  >
                    <span>Click to Drop Files</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>

                {/* Live Services Ticker */}
                <div className="space-y-2.5 text-xs">
                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
                    <div className="flex items-center gap-2 text-slate-200">
                      <Copy className="w-4 h-4 text-blue-400" />
                      <span>Xerox & Black/White Photocopy</span>
                    </div>
                    <span className="text-emerald-400 font-semibold font-mono">Ready in 2 min</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
                    <div className="flex items-center gap-2 text-slate-200">
                      <ShieldCheck className="w-4 h-4 text-blue-400" />
                      <span>Aadhaar Download & PVC Card</span>
                    </div>
                    <span className="text-blue-300 font-semibold font-mono">Official Portal</span>
                  </div>

                  <div className="flex items-center justify-between p-2.5 rounded-xl bg-slate-800/60 border border-slate-700/50">
                    <div className="flex items-center gap-2 text-slate-200">
                      <Zap className="w-4 h-4 text-amber-400" />
                      <span>Electricity & Water Bill Payment</span>
                    </div>
                    <span className="text-amber-400 font-semibold font-mono">Instant BBPS</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </div>
      </section>

      {/* 2. HOW DOCUMENT DROP WORKS (Step-by-step) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-primary bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            Simplest Way to Print
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
            How Our Document Drop Works
          </h2>
          <p className="text-slate-600 text-sm sm:text-base mt-2">
            No need to struggle with email attachments. Follow these 4 easy steps from your mobile or PC:
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs relative hover:border-blue-300 transition-colors">
            <span className="text-4xl font-black text-slate-100 absolute top-4 right-4">01</span>
            <div className="w-12 h-12 rounded-xl bg-blue-50 text-brand-primary flex items-center justify-center font-bold text-lg mb-4">
              <UploadCloud className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-1">Select & Upload</h3>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Choose your PDF, photos, or documents from your phone or computer. Multiple files supported.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs relative hover:border-blue-300 transition-colors">
            <span className="text-4xl font-black text-slate-100 absolute top-4 right-4">02</span>
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-lg mb-4">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-1">Enter Details</h3>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Enter your Name, Mobile Number, and instructions (e.g. &ldquo;2 B/W copies, back-to-back&rdquo;).
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs relative hover:border-blue-300 transition-colors">
            <span className="text-4xl font-black text-slate-100 absolute top-4 right-4">03</span>
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold text-lg mb-4">
              <Sparkles className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-1">Get Submission ID</h3>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Receive your unique tracking code (e.g. VS-20261124-78A1). Vishal Services receives files immediately.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs relative hover:border-blue-300 transition-colors">
            <span className="text-4xl font-black text-slate-100 absolute top-4 right-4">04</span>
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold text-lg mb-4">
              <Printer className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-1">Pick Up & Go</h3>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Your prints and services are ready when you walk into our center. Zero waiting in queues!
            </p>
          </div>

        </div>

        {/* CTA banner */}
        <div className="mt-8 text-center">
          <a
            href="/upload"
            className="inline-flex items-center gap-2 text-sm font-bold text-brand-primary hover:text-blue-700 bg-blue-50 px-5 py-2.5 rounded-full border border-blue-200 hover:bg-blue-100 transition-all"
          >
            <span>Try Document Drop Now &ndash; It Takes Only 30 Seconds</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* 3. POPULAR SERVICES WITH CATEGORY FILTER */}
      <section id="services" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Complete Digital Solutions
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              Our Popular Services
            </h2>
            <p className="text-slate-600 text-sm mt-1">
              Select any service to view turnaround time, details, or to make an enquiry.
            </p>
          </div>

          <a
            href="/services"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-primary hover:text-blue-800 transition-colors"
          >
            <span>View All 30+ Services</span>
            <ArrowRight className="w-4 h-4" />
          </a>
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                activeCategory === cat.id
                  ? 'bg-brand-primary text-white shadow-sm shadow-blue-500/30'
                  : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        {/* Services Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredServices.map((service) => (
            <ServiceCard
              key={service.id}
              service={service}
              onSelect={(s) => setSelectedService(s)}
            />
          ))}
        </div>
      </section>

      {/* 4. WHY CHOOSE VISHAL SERVICES */}
      <section className="bg-slate-900 text-white py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-300 bg-blue-900/50 px-3 py-1 rounded-full border border-blue-700/50">
              Why Customers Trust Us
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-3">
              Why Choose Vishal Services?
            </h2>
            <p className="text-slate-300 text-sm sm:text-base mt-2">
              We combine heavy-duty professional machines, fast turnaround, and patient, personalized assistance for every customer.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-6 sm:p-8 hover:border-blue-500 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center mb-5">
                <Printer className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Commercial-Grade Equipment</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                We use high-speed Canon and HP commercial multi-function printers, thermal laminators, and ring binders for crisp, professional document outputs.
              </p>
            </div>

            <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-6 sm:p-8 hover:border-blue-500 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center mb-5">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Bank-Grade Data Privacy</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Your personal IDs, certificates, and financial documents are held securely. They are strictly processed for your job and deleted automatically.
              </p>
            </div>

            <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-6 sm:p-8 hover:border-blue-500 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-amber-600/20 text-amber-400 flex items-center justify-center mb-5">
                <Users className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Non-Tech Friendly Support</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Not familiar with smartphones, PDFs, or online application portals? Our friendly staff guides you step-by-step through every form filling and download.
              </p>
            </div>

            <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-6 sm:p-8 hover:border-blue-500 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center mb-5">
                <Zap className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Instant BBPS Bill Payments</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Pay electricity, water, gas, mobile, and DTH bills with instant clearance and official computerized receipts so you avoid late penalties.
              </p>
            </div>

            <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-6 sm:p-8 hover:border-blue-500 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-sky-600/20 text-sky-400 flex items-center justify-center mb-5">
                <FileCheck2 className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Zero-Error Form Submissions</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Expert assistance with Job applications, UPSC/SSC forms, and college admissions. We ensure precise photo/signature KB resizing so forms don&apos;t get rejected.
              </p>
            </div>

            <div className="bg-slate-800/70 border border-slate-700/70 rounded-2xl p-6 sm:p-8 hover:border-blue-500 transition-colors">
              <div className="w-12 h-12 rounded-xl bg-teal-600/20 text-teal-400 flex items-center justify-center mb-5">
                <Clock className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-white mb-2">Extended Operating Hours</h3>
              <p className="text-slate-400 text-sm leading-relaxed">
                Open from 8:30 AM to 9:00 PM all 7 days a week (Monday to Sunday), so you can access services anytime, including weekends.
              </p>
            </div>

          </div>
        </div>
      </section>

      {/* 5. CUSTOMER BENEFITS (Who benefits?) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-primary bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            Tailored For You
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
            Designed for Every Customer&apos;s Need
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center font-bold mb-3">
              🎓
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-1.5">Students</h3>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Assignments, project binding, scholarship forms, exam admit cards, and affordable color prints.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold mb-3">
              💼
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-1.5">Job Seekers</h3>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Professional resume making, instant passport photos with white/blue background, and error-free job form filling.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold mb-3">
              🏢
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-1.5">Small Businesses</h3>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Bulk invoice printing, legal agreement photocopy, GST document scanning, and bill payments.
            </p>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center font-bold mb-3">
              👵
            </div>
            <h3 className="font-bold text-slate-900 text-base mb-1.5">Senior Citizens</h3>
            <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
              Patient assistance with pension verification, Life Certificate (Jeevan Pramaan), Aadhaar card, and utility bills.
            </p>
          </div>
        </div>
      </section>

      {/* 6. BUSINESS LOCATION & HOURS SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-tr from-brand-navy to-slate-900 rounded-3xl p-8 sm:p-12 text-white relative overflow-hidden border border-slate-800 shadow-xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            
            <div className="space-y-4">
              <span className="text-xs font-bold uppercase tracking-wider text-blue-300 bg-blue-900/50 px-3 py-1 rounded-full border border-blue-700/50">
                Visit Our Center
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                Conveniently Located on Dimna Road, Mango
              </h2>
              <p className="text-slate-300 text-sm leading-relaxed">
                Step into our digital center in Jamshedpur for fast, comfortable service. Walk-ins are always welcome.
              </p>

              <div className="space-y-3 pt-2 text-sm text-slate-300">
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-blue-400 flex-shrink-0 mt-0.5" />
                  <span>Shop No - G27 KailashDham Hill View Colony Dimna Road Mango Near Suman Hotel Jamshedpur Jharkhand - 831018</span>
                </div>
                <div className="flex items-center gap-3">
                  <PhoneCall className="w-5 h-5 text-emerald-400 flex-shrink-0" />
                  <a href="tel:+919334930996" className="hover:text-white font-semibold text-white">
                    +91 9334930996
                  </a>
                </div>
                <div className="flex items-center gap-3">
                  <Clock className="w-5 h-5 text-amber-400 flex-shrink-0" />
                  <span>Monday to Sunday: 8:30 AM &ndash; 9:00 PM (All 7 Days)</span>
                </div>
              </div>

              <div className="pt-4 flex flex-wrap gap-3">
                <a
                  href="https://maps.google.com/?q=vishal+services%2C+Shop+No+G27+KailashDham+Hill+View+Colony+Dimna+Road+Mango+Jamshedpur+831018"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-5 py-3 rounded-xl text-sm transition-all shadow-md"
                >
                  <MapPin className="w-4 h-4" />
                  <span>Get Directions on Google Maps</span>
                </a>

                <a
                  href="https://wa.me/919334930996"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-5 py-3 rounded-xl text-sm transition-all shadow-md"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Simulated Interactive Map Card */}
            <div className="bg-slate-800/80 rounded-2xl border border-slate-700 p-6 flex flex-col justify-between text-center relative overflow-hidden h-72">
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />
              
              <div className="relative z-10 flex items-center justify-between">
                <span className="text-xs font-mono font-bold text-slate-400 uppercase">Interactive Landmark Map</span>
                <span className="text-[11px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded font-medium">
                  Center Active
                </span>
              </div>

              <div className="relative z-10 my-auto space-y-2">
                <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-blue-500/40">
                  <MapPin className="w-6 h-6 animate-bounce" />
                </div>
                <h4 className="font-bold text-base text-white">VISHAL SERVICES CENTER</h4>
                <p className="text-xs text-slate-300 max-w-xs mx-auto">
                  vishal services, Shop No G27 KailashDham Hill View Colony Dimna Road Mango Jamshedpur 831018
                </p>
              </div>

              <div className="relative z-10">
                <a
                  href="https://maps.google.com/?q=vishal+services%2C+Shop+No+G27+KailashDham+Hill+View+Colony+Dimna+Road+Mango+Jamshedpur+831018"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-blue-300 hover:text-white underline font-medium"
                >
                  Open in Google Maps App &rarr;
                </a>
              </div>
            </div>

          </div>
        </div>
      </section>

      {/* Detail Modal */}
      <ServiceModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
      />
    </div>
  );
}
