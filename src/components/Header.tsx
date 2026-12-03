'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/navigation';
import { usePathname } from 'next/navigation';
import { 
  Printer, 
  Phone, 
  MessageCircle, 
  Menu, 
  X, 
  UploadCloud, 
  Search, 
  ShieldCheck, 
  Clock, 
  MapPin,
  Lock
} from 'lucide-react';

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { name: 'Home', href: '/' },
    { name: 'About Us', href: '/about' },
    { name: 'Our Services', href: '/services' },
    { name: 'Upload Documents', href: '/upload', highlight: true },
    { name: 'Track Request', href: '/track' },
    { name: 'Contact Us', href: '/contact' },
  ];

  const isActive = (path: string) => {
    if (path === '/' && pathname === '/') return true;
    if (path !== '/' && pathname.startsWith(path)) return true;
    return false;
  };

  return (
    <header className="sticky top-0 z-50 transition-all duration-300">
      {/* Top Notification / Info Bar */}
      <div className="bg-brand-navyDark text-slate-300 text-xs py-2 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row justify-between items-center gap-2">
          <div className="flex items-center gap-4 text-center sm:text-left">
            <span className="flex items-center gap-1.5 font-medium text-emerald-400">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Open Today: 8:30 AM – 9:00 PM
            </span>
            <span className="hidden md:inline text-slate-600">|</span>
            <span className="hidden md:flex items-center gap-1 text-slate-300">
              <MapPin className="w-3.5 h-3.5 text-blue-400" />
              Shop No - G27 KailashDham, Dimna Road, Mango, Jamshedpur
            </span>
          </div>

          <div className="flex items-center gap-4">
            <a 
              href="tel:+919334930996" 
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-blue-400" />
              <span className="font-semibold text-slate-200">+91 9334930996</span>
            </a>
            <span className="text-slate-600">|</span>
            <a 
              href="https://wa.me/919334930996?text=Hello%20Vishal%20Services,%20I%20have%20an%20enquiry%20regarding%20your%20services." 
              target="_blank" 
              rel="noopener noreferrer"
              className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp Us</span>
            </a>
            <span className="text-slate-600">|</span>
            <a
              href="/admin/login"
              className="flex items-center gap-1 text-slate-400 hover:text-blue-300 transition-colors text-xs"
              title="Staff Portal Login"
            >
              <Lock className="w-3 h-3 text-slate-400" />
              <span>Admin</span>
            </a>
          </div>
        </div>
      </div>

      {/* Main Navbar */}
      <nav 
        className={`w-full transition-all duration-300 ${
          scrolled 
            ? 'glass-nav shadow-md border-b border-slate-200/80 py-2.5' 
            : 'bg-white border-b border-slate-200 py-3.5'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo & Brand Identity */}
          <a href="/" className="flex items-center gap-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-brand-navy to-brand-primary flex items-center justify-center text-white shadow-md shadow-blue-900/20 group-hover:scale-105 transition-transform">
              <Printer className="w-6 h-6 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-brand-navy">
                  VISHAL
                </span>
                <span className="font-extrabold text-xl sm:text-2xl tracking-tight text-brand-primary">
                  SERVICES
                </span>
              </div>
              <p className="text-[10px] tracking-wider font-semibold uppercase text-slate-500">
                Digital Service Center &bull; Xerox &bull; Printing
              </p>
            </div>
          </a>

          {/* Desktop Navigation Menu */}
          <div className="hidden lg:flex items-center gap-1 xl:gap-2">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              if (link.highlight) {
                return (
                  <a
                    key={link.name}
                    href={link.href}
                    className="ml-2 inline-flex items-center gap-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-4 py-2 rounded-lg font-semibold text-sm shadow-sm shadow-blue-500/30 hover:shadow-md hover:shadow-blue-500/40 transition-all transform hover:-translate-y-0.5"
                  >
                    <UploadCloud className="w-4 h-4 animate-bounce-subtle" />
                    <span>Upload Documents</span>
                    <span className="text-[10px] bg-white/20 uppercase tracking-wider px-1.5 py-0.5 rounded font-bold">
                      Drop Portal
                    </span>
                  </a>
                );
              }

              return (
                <a
                  key={link.name}
                  href={link.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    active
                      ? 'text-brand-primary font-bold bg-blue-50'
                      : 'text-slate-700 hover:text-brand-primary hover:bg-slate-50'
                  }`}
                >
                  {link.name}
                </a>
              );
            })}
          </div>

          {/* Mobile Menu Button */}
          <div className="lg:hidden flex items-center gap-2">
            <a
              href="/upload"
              className="bg-brand-primary text-white text-xs font-semibold px-3 py-2 rounded-lg flex items-center gap-1.5 shadow-sm"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span>Upload</span>
            </a>
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 focus:outline-none"
              aria-label="Toggle menu"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {isOpen && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 pt-3 pb-6 space-y-2 animate-fadeIn shadow-xl">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={`block px-3 py-2.5 rounded-lg text-base font-medium ${
                    link.highlight
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold flex items-center justify-between'
                      : active
                      ? 'bg-blue-50 text-brand-primary font-bold'
                      : 'text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span>{link.name}</span>
                  {link.highlight && (
                    <span className="text-xs bg-white/25 px-2 py-0.5 rounded font-bold">
                      Direct Drop
                    </span>
                  )}
                </a>
              );
            })}

            <div className="pt-4 mt-2 border-t border-slate-100 flex flex-col gap-2">
              <a
                href="https://wa.me/919334930996"
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 bg-emerald-600 text-white py-2.5 rounded-lg text-sm font-semibold"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Chat on WhatsApp</span>
              </a>
              <a
                href="/admin/login"
                className="w-full flex items-center justify-center gap-1.5 text-slate-600 hover:text-slate-900 py-2 text-xs font-medium"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Admin Staff Login</span>
              </a>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
