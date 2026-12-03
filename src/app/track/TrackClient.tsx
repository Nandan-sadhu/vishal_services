'use client';

import React, { useState, useEffect } from 'react';
import {
  Search,
  Clock,
  CheckCircle2,
  AlertTriangle,
  MessageCircle,
  FileText,
  Calendar,
  Phone,
  PackageCheck,
} from 'lucide-react';
import { SubmissionStatus } from '@/lib/types';

interface TrackedSubmission {
  id: string;
  submissionCode: string;
  customerName: string;
  customerPhone: string;
  serviceName: string;
  status: SubmissionStatus;
  adminRemarks: string;
  fileCount: number;
  fileNames: string[];
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
}

const STATUS_STEPS: { key: SubmissionStatus; label: string; desc: string }[] = [
  { key: 'RECEIVED', label: 'Received', desc: 'Documents received in system' },
  { key: 'PENDING_PRINTING', label: 'Queued', desc: 'Waiting for assigned printer' },
  { key: 'PRINTING_IN_PROGRESS', label: 'In Progress', desc: 'Printing & document processing' },
  { key: 'COMPLETED', label: 'Ready for Pickup', desc: 'Job finished & verified' },
];

export default function TrackClient({ initialCode = '' }: { initialCode?: string }) {
  const [submissionCode, setSubmissionCode] = useState(initialCode);
  const [phone, setPhone] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [results, setResults] = useState<TrackedSubmission[]>([]);

  useEffect(() => {
    if (initialCode) {
      setSubmissionCode(initialCode);
    }
  }, [initialCode]);

  const handleTrack = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setResults([]);

    const cleanCode = submissionCode.trim().toUpperCase();
    const cleanPhone = phone.replace(/[^0-9]/g, '');

    if (!cleanCode && !cleanPhone) {
      setError('Please enter either your Submission ID (Tracking Number) or your 10-digit Mobile Number.');
      return;
    }

    if (cleanPhone && cleanPhone.length < 10) {
      setError('Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsLoading(true);

    try {
      const res = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          submissionCode: cleanCode || undefined,
          phone: cleanPhone || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || 'No matching requests found.');
        setIsLoading(false);
        return;
      }

      const list: TrackedSubmission[] = Array.isArray(data.submissions)
        ? data.submissions
        : data.submission
        ? [data.submission]
        : [];

      setResults(list);
      setIsLoading(false);
    } catch {
      setError('Network error occurred. Please try again.');
      setIsLoading(false);
    }
  };

  const getStepIndex = (status: SubmissionStatus): number => {
    switch (status) {
      case 'RECEIVED':
        return 0;
      case 'PENDING_PRINTING':
        return 1;
      case 'PRINTING_IN_PROGRESS':
        return 2;
      case 'COMPLETED':
        return 3;
      case 'CUSTOMER_CONTACT_REQUIRED':
        return 1;
      default:
        return 0;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/70 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-8">
        
        {/* Title & Introduction */}
        <div className="text-center space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-brand-primary bg-blue-50 px-3 py-1 rounded-full border border-blue-200">
            Real-Time Tracking
          </span>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight">
            Track Your Request Status
          </h1>
          <p className="text-slate-600 text-sm sm:text-base max-w-lg mx-auto">
            Enter either your <strong>Tracking Number (Submission ID)</strong> or your <strong>Mobile Number</strong> to view all your printing and service orders.
          </p>
        </div>

        {/* Search Input Card */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-xl p-6 sm:p-8">
          <form onSubmit={handleTrack} className="space-y-4">
            
            <div className="grid grid-cols-1 sm:grid-cols-11 gap-3 items-end">
              <div className="sm:col-span-5 space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Tracking Number (Submission ID)
                </label>
                <input
                  type="text"
                  value={submissionCode}
                  onChange={(e) => setSubmissionCode(e.target.value)}
                  placeholder="e.g. VS-20261124-78A1"
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 text-sm font-mono uppercase focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="sm:col-span-1 flex items-center justify-center py-1 sm:py-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full border border-slate-200">
                  OR
                </span>
              </div>

              <div className="sm:col-span-5 space-y-1.5">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Registered Mobile Number
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">
                    +91
                  </span>
                  <input
                    type="tel"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="9334930996"
                    className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            <p className="text-[11px] text-slate-500 text-center sm:text-left">
              Tip: Entering your Mobile Number shows <strong>all printing &amp; service orders</strong> placed with that number.
            </p>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 text-xs sm:text-sm p-3.5 rounded-xl flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3.5 px-6 rounded-xl font-bold text-sm text-white bg-brand-primary hover:bg-blue-700 transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
            >
              <Search className="w-4 h-4" />
              <span>{isLoading ? 'Searching Records...' : 'Check Request Status'}</span>
            </button>
          </form>
        </div>

        {/* MULTIPLE ORDERS SUMMARY BANNER */}
        {results.length > 0 && (
          <div className="bg-blue-50 border border-blue-200 rounded-2xl px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm text-blue-900">
            <div className="flex items-center gap-2 font-semibold">
              <PackageCheck className="w-5 h-5 text-brand-primary flex-shrink-0" />
              <span>
                Showing <strong>{results.length}</strong> {results.length === 1 ? 'Order' : 'Orders'}
                {results[0]?.customerName ? ` for ${results[0].customerName}` : ''}
              </span>
            </div>
            <span className="text-xs text-blue-700 font-medium">Sorted by newest first</span>
          </div>
        )}

        {/* RESULTS CARDS */}
        <div className="space-y-6">
          {results.map((result) => {
            const currentStep = getStepIndex(result.status);

            return (
              <div
                key={result.id}
                className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden animate-fadeIn space-y-6"
              >
                {/* Header Status Bar */}
                <div className="bg-gradient-to-r from-brand-navy to-brand-blue p-6 text-white flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <span className="text-xs uppercase tracking-wider text-blue-200 bg-white/10 px-2.5 py-0.5 rounded-full inline-block mb-1 font-mono">
                      Reference: {result.submissionCode}
                    </span>
                    <h3 className="text-xl font-bold">{result.serviceName}</h3>
                    <p className="text-xs text-blue-100 mt-0.5">
                      Customer: <strong>{result.customerName}</strong> &bull; Contact: {result.customerPhone}
                    </p>
                  </div>

                  {/* Status Badge */}
                  <div>
                    {result.status === 'COMPLETED' ? (
                      <span className="inline-flex items-center gap-1.5 bg-emerald-500 text-white font-bold px-3.5 py-1.5 rounded-full text-xs shadow-sm">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Completed &amp; Ready</span>
                      </span>
                    ) : result.status === 'CUSTOMER_CONTACT_REQUIRED' ? (
                      <span className="inline-flex items-center gap-1.5 bg-amber-500 text-white font-bold px-3.5 py-1.5 rounded-full text-xs shadow-sm">
                        <AlertTriangle className="w-4 h-4" />
                        <span>Contact Required</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 bg-blue-500 text-white font-bold px-3.5 py-1.5 rounded-full text-xs shadow-sm">
                        <Clock className="w-4 h-4 animate-spin" />
                        <span>Processing In Progress</span>
                      </span>
                    )}
                  </div>
                </div>

                {/* Content Details */}
                <div className="p-6 sm:p-8 space-y-8">
                  
                  {/* Stepper Progress Bar */}
                  <div className="space-y-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Request Processing Timeline
                    </h4>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                      {STATUS_STEPS.map((step, idx) => {
                        const isDone = idx <= currentStep && result.status !== 'CUSTOMER_CONTACT_REQUIRED';

                        return (
                          <div
                            key={step.key}
                            className={`p-3.5 rounded-2xl border text-center relative transition-all ${
                              isDone
                                ? 'bg-blue-50/70 border-blue-300 text-brand-primary'
                                : 'bg-slate-50 border-slate-200 text-slate-400'
                            }`}
                          >
                            <div
                              className={`w-8 h-8 rounded-full flex items-center justify-center mx-auto mb-2 font-bold text-xs ${
                                isDone
                                  ? 'bg-brand-primary text-white'
                                  : 'bg-slate-200 text-slate-500'
                              }`}
                            >
                              {isDone ? '✓' : idx + 1}
                            </div>
                            <h5 className="font-bold text-xs text-slate-800">{step.label}</h5>
                            <p className="text-[10px] text-slate-500 mt-0.5">{step.desc}</p>
                          </div>
                        );
                      })}
                    </div>

                    {/* If Customer Contact is Required Banner */}
                    {result.status === 'CUSTOMER_CONTACT_REQUIRED' && (
                      <div className="bg-amber-50 border-2 border-amber-300 p-4 rounded-2xl flex items-start gap-3 text-amber-900 text-xs sm:text-sm">
                        <AlertTriangle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold">Attention: Clarification Needed</p>
                          <p className="mt-0.5">
                            Our operator needs quick clarification on your print requirements or page layout. Please message us on WhatsApp or call our center.
                          </p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Admin Remarks intended for customer */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Center Remarks for You
                    </h4>
                    <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200 text-slate-800 text-sm">
                      <p className="font-medium">{result.adminRemarks}</p>
                    </div>
                  </div>

                  {/* Document Overview */}
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Submitted Documents ({result.fileCount})
                    </h4>
                    <div className="space-y-1.5">
                      {result.fileNames.map((fn, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2.5 text-xs text-slate-700 bg-slate-50 p-2.5 rounded-xl border border-slate-200"
                        >
                          <FileText className="w-4 h-4 text-blue-600 flex-shrink-0" />
                          <span className="font-medium truncate">{fn}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Meta information: Dates */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-slate-500 border-t border-slate-100 pt-4">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      <span>
                        Submitted on:{' '}
                        <strong>
                          {new Date(result.createdAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="w-4 h-4 text-slate-400" />
                      <span>
                        Last Status Update:{' '}
                        <strong>
                          {new Date(result.updatedAt).toLocaleString('en-IN', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                          })}
                        </strong>
                      </span>
                    </div>
                  </div>

                  {/* Actions: WhatsApp Enquiry */}
                  <div className="pt-2 flex flex-col sm:flex-row gap-3">
                    <a
                      href={`https://wa.me/919334930996?text=${encodeURIComponent(
                        `Hello Vishal Services, checking on my request *${result.submissionCode}* (${result.serviceName}).`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-5 rounded-xl text-xs sm:text-sm transition-all shadow-sm"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Inquire on WhatsApp</span>
                    </a>

                    <a
                      href="tel:+919334930996"
                      className="sm:w-auto inline-flex items-center justify-center gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 px-5 rounded-xl text-xs sm:text-sm transition-all"
                    >
                      <Phone className="w-4 h-4" />
                      <span>Call Center (+91 9334930996)</span>
                    </a>
                  </div>

                </div>
              </div>
            );
          })}
        </div>

      </div>
    </div>
  );
}
