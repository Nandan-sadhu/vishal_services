'use client';

import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Printer, 
  UploadCloud, 
  Filter, 
  Layers, 
  MessageCircle, 
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { ServiceItem, ServiceCategory } from '@/lib/types';
import ServiceCard from '@/components/ServiceCard';
import ServiceModal from '@/components/ServiceModal';

interface ServicesClientProps {
  initialServices: ServiceItem[];
}

export default function ServicesClient({ initialServices }: ServicesClientProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedService, setSelectedService] = useState<ServiceItem | null>(null);

  const categoryList = [
    { id: 'all', name: 'All Services', count: initialServices.length },
    {
      id: 'xerox-printing',
      name: 'Xerox & Printing',
      count: initialServices.filter((s) => s.category === 'xerox-printing').length,
    },
    {
      id: 'aadhaar-services',
      name: 'Aadhaar Assistance',
      count: initialServices.filter((s) => s.category === 'aadhaar-services').length,
    },
    {
      id: 'banking-financial',
      name: 'Banking & Cash (AEPS)',
      count: initialServices.filter((s) => s.category === 'banking-financial').length,
    },
    {
      id: 'bill-payments',
      name: 'Bill Payments',
      count: initialServices.filter((s) => s.category === 'bill-payments').length,
    },
    {
      id: 'ticket-booking',
      name: 'Ticket Booking',
      count: initialServices.filter((s) => s.category === 'ticket-booking').length,
    },
    {
      id: 'online-government',
      name: 'Online & Govt Forms',
      count: initialServices.filter((s) => s.category === 'online-government').length,
    },
  ];

  const filteredServices = useMemo(() => {
    return initialServices.filter((s) => {
      const matchesCategory =
        selectedCategory === 'all' || s.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.categoryName.toLowerCase().includes(q) ||
        (s.detailedInfo && s.detailedInfo.toLowerCase().includes(q));

      return matchesCategory && matchesSearch;
    });
  }, [initialServices, selectedCategory, searchQuery]);

  return (
    <div className="min-h-screen bg-slate-50/70 pb-20">
      
      {/* Header Banner */}
      <section className="bg-gradient-to-r from-brand-navyDark via-brand-navy to-brand-blue text-white py-14 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-7xl mx-auto text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-200 bg-white/10 px-3 py-1 rounded-full border border-white/20 inline-block">
            Comprehensive Digital Catalog
          </span>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
            Our Digital & Print Services
          </h1>
          <p className="text-slate-300 text-sm sm:text-base max-w-2xl mx-auto leading-relaxed">
            From high-speed Xerox and instant photo printing to Aadhaar assistance, AEPS cash withdrawals, and online government form filling.
          </p>

          {/* Quick Search Input */}
          <div className="pt-4 max-w-xl mx-auto">
            <div className="relative">
              <Search className="w-5 h-5 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search services (e.g. Xerox, Passport photo, Aadhaar, Electricity bill, PAN)..."
                className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white text-slate-900 placeholder:text-slate-400 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-lg"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-xs text-slate-400 hover:text-slate-600 bg-slate-100 px-2 py-1 rounded"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        
        {/* Category Navigation Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar border-b border-slate-200">
          {categoryList.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap transition-all ${
                  active
                    ? 'bg-brand-primary text-white shadow-sm shadow-blue-500/30'
                    : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
                }`}
              >
                <span>{cat.name}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${
                    active ? 'bg-white/25 text-white' : 'bg-slate-100 text-slate-500'
                  }`}
                >
                  {cat.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Results Counter & Fast Upload Banner */}
        <div className="flex flex-col sm:flex-row items-center justify-between mb-6 gap-3">
          <p className="text-sm font-medium text-slate-600">
            Showing <strong className="text-slate-900">{filteredServices.length}</strong> services
            {selectedCategory !== 'all' && (
              <span> in &ldquo;{categoryList.find((c) => c.id === selectedCategory)?.name}&rdquo;</span>
            )}
            {searchQuery && (
              <span> matching &ldquo;{searchQuery}&rdquo;</span>
            )}
          </p>

          <a
            href="/upload"
            className="inline-flex items-center gap-2 bg-blue-50 hover:bg-blue-100 text-brand-primary font-semibold text-xs px-4 py-2 rounded-xl border border-blue-200 transition-colors"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Have files to print? Use Document Drop &rarr;</span>
          </a>
        </div>

        {/* Services Grid */}
        {filteredServices.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredServices.map((service) => (
              <ServiceCard
                key={service.id}
                service={service}
                onSelect={(s) => setSelectedService(s)}
              />
            ))}
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto space-y-3">
            <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
              <Search className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-slate-900 text-lg">No services found</h3>
            <p className="text-xs text-slate-500">
              We couldn&apos;t find any service matching &ldquo;{searchQuery}&rdquo;. Try another term or contact us on WhatsApp directly.
            </p>
            <button
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('all');
              }}
              className="text-xs font-semibold text-brand-primary hover:underline pt-2 block"
            >
              Reset filters
            </button>
          </div>
        )}

        {/* Bottom Assistance Callout */}
        <div className="mt-16 bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-6 sm:p-8 text-white flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-1 text-center md:text-left">
            <h3 className="text-lg sm:text-xl font-bold">Need a Custom or Unlisted Online Service?</h3>
            <p className="text-xs sm:text-sm text-blue-200 max-w-xl">
              We assist with state scholarship schemes, legal affidavits, domicile certificates, land records (Khasra/Khatauni), and other custom document tasks.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <a
              href="https://wa.me/919334930996?text=Hello%20Vishal%20Services,%20I%20need%20assistance%20with%20a%20custom%20online%20service."
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-5 py-3 rounded-xl text-sm transition-all shadow-md"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>

      </div>

      {/* Service Detail Modal */}
      <ServiceModal
        service={selectedService}
        onClose={() => setSelectedService(null)}
      />
    </div>
  );
}
