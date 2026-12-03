import React from 'react';
import {
  Printer,
  ShieldCheck,
  Users,
  Clock,
  CheckCircle2,
  MapPin,
  PhoneCall,
  Sparkles,
  ArrowRight,
  HeartHandshake,
  Layers,
  FileCheck,
} from 'lucide-react';

export const metadata = {
  title: 'About Us – VISHAL SERVICES',
  description:
    'Learn about Vishal Services, your dependable local digital service and document printing center.',
};

export default function AboutPage() {
  return (
    <div className="space-y-16 pb-20">
      
      {/* Hero Banner */}
      <section className="bg-gradient-to-r from-brand-navyDark via-brand-navy to-brand-blue text-white py-16 px-4 sm:px-6 lg:px-8 border-b border-slate-800">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <span className="text-xs font-bold uppercase tracking-wider text-blue-200 bg-white/10 px-3 py-1 rounded-full border border-white/20 inline-block">
            Who We Are
          </span>
          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            About Vishal Services
          </h1>
          <p className="text-slate-300 text-base sm:text-lg leading-relaxed max-w-2xl mx-auto">
            A customer-first digital service center dedicated to making document printing, online government portals, utility bill payments, and banking services accessible to everyone.
          </p>
        </div>
      </section>

      {/* Main Introduction & Mission */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          
          <div className="space-y-5">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Our Identity
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-snug">
              Bridging the Digital Gap with Dependable In-Person & Online Support
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              At <strong>VISHAL SERVICES</strong>, we recognize that dealing with government portals, online application forms, PDF conversions, and printing specifications can often be overwhelming or confusing.
            </p>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Whether you need urgent black-and-white photocopies for an exam, instant passport-sized photos with verified white backgrounds, Aadhaar download assistance, electricity bill clearance, or cash withdrawal without an ATM card, we provide a clean, organized, and friendly destination where all these needs are resolved in one visit.
            </p>
          </div>

          <div className="bg-gradient-to-tr from-slate-900 to-brand-navy rounded-3xl p-8 text-white shadow-xl space-y-6">
            <h3 className="text-xl font-bold flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <span>Our Core Mission</span>
            </h3>
            <p className="text-slate-300 text-sm leading-relaxed">
              To provide our community with reliable, high-speed, and affordable digital services under one roof &ndash; delivered with patience, transparency, and uncompromising respect for customer document privacy.
            </p>

            <div className="space-y-3.5 pt-2 border-t border-slate-800 text-xs sm:text-sm">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Accessible to All:</strong> Dedicated assistance for elderly citizens, non-smartphone users, and students who need hands-on help.
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Zero Technical Hassle:</strong> Our &ldquo;Document Drop Portal&rdquo; lets customers upload files directly without needing email accounts.
                </span>
              </div>
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />
                <span>
                  <strong>Commercial Precision:</strong> Industrial Canon & HP multifunction machines ensuring dark text, sharp lines, and fast job completion.
                </span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* Why Customers Trust Us */}
      <section className="bg-slate-50/80 py-16 border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
              Customer First Approach
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
              Why Customers Rely on Vishal Services
            </h2>
            <p className="text-slate-600 text-sm mt-2">
              Our principles ensure every visitor receives prompt, honest, and high-quality service.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-2">Uncompromising Data Privacy</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                We treat every customer&apos;s marksheets, identity cards, and personal photographs with total confidentiality. Uploaded files are strictly stored in private encrypted storage and scheduled for automatic deletion.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-4">
                <HeartHandshake className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-2">Patient Guidance for Everyone</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Never feel embarrassed if you don&apos;t understand an online procedure. Our staff will sit with you, check application guidelines, format photo sizes, and review every field before final submission.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-4">
                <Printer className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-slate-900 text-base mb-2">Transparent, Nominal Rates</h3>
              <p className="text-slate-600 text-xs sm:text-sm leading-relaxed">
                Standardized, fair pricing for single prints, bulk copies, lamination, and form assistance with no hidden charges. Exact quotes provided before taking up your job.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* CTA Box */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-r from-brand-navy to-brand-blue rounded-3xl p-8 sm:p-12 text-white text-center space-y-5 shadow-xl">
          <h2 className="text-2xl sm:text-3xl font-extrabold">Ready to Get Your Documents Processed?</h2>
          <p className="text-blue-100 text-sm sm:text-base max-w-xl mx-auto">
            Upload your files through our Document Drop Portal right now, or visit our shop at Dimna Road, Mango, Jamshedpur.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <a
              href="/upload"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-white text-brand-navy hover:bg-blue-50 font-bold px-6 py-3.5 rounded-xl text-sm transition-all shadow-md"
            >
              <span>Upload Documents Now</span>
              <ArrowRight className="w-4 h-4" />
            </a>

            <a
              href="/contact"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-blue-700/60 hover:bg-blue-700 text-white border border-blue-400/40 font-semibold px-6 py-3.5 rounded-xl text-sm transition-all"
            >
              <span>View Location & Hours</span>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
}
