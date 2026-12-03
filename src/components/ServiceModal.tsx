'use client';

import React from 'react';
import { X, Clock, MessageCircle, UploadCloud, CheckCircle2, Shield, Info } from 'lucide-react';
import { ServiceItem } from '@/lib/types';
import ServiceIcon from './ServiceIcon';

interface ServiceModalProps {
  service: ServiceItem | null;
  onClose: () => void;
}

export default function ServiceModal({ service, onClose }: ServiceModalProps) {
  if (!service) return null;

  const whatsappMessage = encodeURIComponent(
    `Hello Vishal Services, I want to inquire about: *${service.name}*. Please provide details and pricing.`
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs animate-fadeIn">
      <div 
        className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 transform transition-all"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="bg-gradient-to-r from-brand-navy to-brand-blue p-6 text-white relative">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 text-white">
              <ServiceIcon name={service.iconName} className="w-7 h-7" />
            </div>
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-blue-200 bg-white/15 px-2.5 py-0.5 rounded-full inline-block mb-1">
                {service.categoryName}
              </span>
              <h3 className="text-xl font-bold leading-tight">{service.name}</h3>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-5 text-sm text-slate-600">
          <div>
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Overview</h4>
            <p className="text-slate-800 font-medium leading-relaxed">{service.description}</p>
          </div>

          {service.detailedInfo && (
            <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-100">
              <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1 flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-blue-600" />
                Service Details & Process
              </h4>
              <p className="text-slate-700 leading-relaxed text-xs">{service.detailedInfo}</p>
            </div>
          )}

          {/* Quick Specifications */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <div className="bg-blue-50/70 p-3 rounded-xl border border-blue-100">
              <div className="flex items-center gap-1.5 text-blue-700 font-semibold text-xs mb-1">
                <Clock className="w-4 h-4" />
                <span>Estimated Time</span>
              </div>
              <p className="text-slate-800 font-bold text-sm">{service.estimatedTime}</p>
            </div>

            <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-100">
              <div className="flex items-center gap-1.5 text-emerald-700 font-semibold text-xs mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>Pricing Guide</span>
              </div>
              <p className="text-slate-800 font-bold text-sm">{service.pricingNote || 'Nominal Center Rates'}</p>
            </div>
          </div>

          <div className="text-xs text-slate-500 flex items-center gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-200/60">
            <Shield className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>Customer document privacy strictly maintained. No personal data shared or misused.</span>
          </div>
        </div>

        {/* Modal Actions */}
        <div className="bg-slate-50 p-4 px-6 border-t border-slate-100 flex flex-col sm:flex-row items-center gap-3">
          <a
            href={`/upload?service=${encodeURIComponent(service.name)}`}
            className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-xl shadow-sm text-sm transition-all"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Drop Files for this Service</span>
          </a>

          <a
            href={`https://wa.me/919334930996?text=${whatsappMessage}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-4 rounded-xl text-sm transition-all"
          >
            <MessageCircle className="w-4 h-4" />
            <span>Enquire on WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
