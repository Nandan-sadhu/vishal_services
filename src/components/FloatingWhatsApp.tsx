'use client';

import React, { useState } from 'react';
import { MessageCircle, X, Send, PhoneCall, Sparkles } from 'lucide-react';

export default function FloatingWhatsApp() {
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState('');

  const quickInquiries = [
    'I want to print documents. Can I send them here?',
    'What is the rate for color Xerox and spiral binding?',
    'I need assistance with Aadhaar download & PVC card.',
    'Do you assist with online job / exam form filling?',
  ];

  const handleSend = (textToSend?: string) => {
    const finalMsg = textToSend || message || 'Hello Vishal Services, I need help with your services.';
    const encoded = encodeURIComponent(finalMsg);
    window.open(`https://wa.me/919334930996?text=${encoded}`, '_blank');
    setIsOpen(false);
    setMessage('');
  };

  return (
    <div className="fixed bottom-6 right-6 z-50">
      {/* Chat Popup Box */}
      {isOpen && (
        <div className="mb-4 w-80 sm:w-96 bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-fadeIn">
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-bold text-lg">
                VS
              </div>
              <div>
                <h4 className="font-bold text-sm leading-tight">Vishal Services Helpdesk</h4>
                <p className="text-[11px] text-emerald-100 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-300 animate-pulse"></span>
                  Typically replies within 5 minutes
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-white/80 hover:text-white p-1 rounded-full hover:bg-white/10"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Body */}
          <div className="p-4 bg-slate-50 space-y-3 max-h-80 overflow-y-auto text-xs">
            {/* Agent Greeting Bubble */}
            <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-slate-100 max-w-[85%] text-slate-800">
              <p className="font-semibold text-emerald-700 mb-1">Namaste! Welcome to Vishal Services.</p>
              <p className="text-slate-600">
                How can we assist you today? You can choose a quick question below or type your inquiry directly.
              </p>
            </div>

            {/* Quick Prompts */}
            <div className="space-y-1.5 pt-2">
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-500" />
                Frequently Asked Inquiries:
              </p>
              {quickInquiries.map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSend(q)}
                  className="w-full text-left bg-white hover:bg-emerald-50 hover:border-emerald-300 border border-slate-200 p-2 rounded-xl text-slate-700 transition-colors shadow-2xs"
                >
                  &bull; {q}
                </button>
              ))}
            </div>
          </div>

          {/* Footer Input */}
          <div className="p-3 bg-white border-t border-slate-200 flex items-center gap-2">
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSend()}
              placeholder="Type your WhatsApp message..."
              className="flex-1 text-xs border border-slate-300 rounded-full px-3 py-2 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-slate-800"
            />
            <button
              onClick={() => handleSend()}
              className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-full transition-colors shadow-sm"
              aria-label="Send WhatsApp message"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Floating Trigger Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center justify-center w-14 h-14 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white rounded-full shadow-lg hover:shadow-emerald-500/50 hover:scale-105 transition-all duration-300"
        aria-label="Contact us on WhatsApp"
      >
        <MessageCircle className="w-7 h-7" />
        
        {/* Unread badge / alert */}
        <span className="absolute -top-1 -right-1 flex h-4 w-4">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white"></span>
        </span>

        {/* Hover Tooltip */}
        <span className="absolute right-16 bg-slate-900 text-white text-xs font-semibold px-3 py-1.5 rounded-lg whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity shadow-lg pointer-events-none">
          Chat on WhatsApp
        </span>
      </button>
    </div>
  );
}
