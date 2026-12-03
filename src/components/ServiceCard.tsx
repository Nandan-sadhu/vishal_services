'use client';

import React from 'react';
import { Clock, MessageCircle, ArrowRight, UploadCloud, ChevronRight } from 'lucide-react';
import { ServiceItem } from '@/lib/types';
import ServiceIcon from './ServiceIcon';

interface ServiceCardProps {
  service: ServiceItem;
  onSelect: (service: ServiceItem) => void;
}

export default function ServiceCard({ service, onSelect }: ServiceCardProps) {
  const whatsappUrl = `https://wa.me/919334930996?text=${encodeURIComponent(
    `Hello Vishal Services, I would like to inquire about *${service.name}*.`
  )}`;

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 hover:border-blue-400/80 p-5 shadow-xs hover:shadow-card transition-all duration-300 flex flex-col justify-between relative overflow-hidden">
      {/* Top Accent Gradient Bar on Hover */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-blue-600 to-indigo-600 opacity-0 group-hover:opacity-100 transition-opacity" />

      {/* Popular Badge */}
      {service.isPopular && (
        <span className="absolute top-4 right-4 bg-blue-50 text-blue-700 text-[11px] font-bold px-2.5 py-0.5 rounded-full border border-blue-200">
          Popular
        </span>
      )}

      <div>
        {/* Icon & Category */}
        <div className="flex items-center gap-3.5 mb-3.5">
          <div className="w-12 h-12 rounded-xl bg-blue-50 text-brand-primary flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-all duration-300 shadow-2xs">
            <ServiceIcon name={service.iconName} className="w-6 h-6" />
          </div>
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
              {service.categoryName}
            </span>
            <h3 className="text-base font-bold text-slate-900 group-hover:text-brand-primary transition-colors line-clamp-1">
              {service.name}
            </h3>
          </div>
        </div>

        {/* Description */}
        <p className="text-slate-600 text-xs sm:text-sm leading-relaxed mb-4 line-clamp-2">
          {service.description}
        </p>

        {/* Meta badges: time & price */}
        <div className="flex flex-wrap items-center gap-2 mb-4 text-xs">
          <div className="flex items-center gap-1 text-slate-500 bg-slate-100 px-2.5 py-1 rounded-md">
            <Clock className="w-3.5 h-3.5 text-blue-500" />
            <span>{service.estimatedTime}</span>
          </div>
          {service.pricingNote && (
            <span className="text-emerald-700 bg-emerald-50 border border-emerald-200/70 px-2.5 py-1 rounded-md font-medium">
              {service.pricingNote}
            </span>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
        <button
          onClick={() => onSelect(service)}
          className="text-xs font-semibold text-brand-primary hover:text-blue-800 flex items-center gap-1 py-1.5 px-2 rounded-lg hover:bg-blue-50 transition-colors"
        >
          <span>Learn More</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </button>

        <div className="flex items-center gap-1.5">
          <a
            href={`/upload?service=${encodeURIComponent(service.name)}`}
            title="Upload Document for this Service"
            className="p-2 text-slate-500 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
          >
            <UploadCloud className="w-4 h-4" />
          </a>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            title="Enquire on WhatsApp"
            className="inline-flex items-center gap-1 bg-emerald-50 hover:bg-emerald-600 text-emerald-700 hover:text-white border border-emerald-200 hover:border-emerald-600 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-all"
          >
            <MessageCircle className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Enquire</span>
          </a>
        </div>
      </div>
    </div>
  );
}
