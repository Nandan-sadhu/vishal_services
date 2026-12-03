'use client';

import React, { useState, useRef } from 'react';
import {
  UploadCloud,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  FileCheck,
  Copy,
  Check,
  MessageCircle,
  Printer,
  ShieldCheck,
  ArrowRight,
  Info,
  Sparkles,
} from 'lucide-react';
import { ServiceItem, BusinessSettings } from '@/lib/types';

interface UploadClientProps {
  services: ServiceItem[];
  initialService: string;
  settings: BusinessSettings;
}

interface SelectedFile {
  file: File;
  id: string;
  name: string;
  size: number;
  formattedSize: string;
}

export default function UploadClient({
  services,
  initialService,
  settings,
}: UploadClientProps) {
  // Form states
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [selectedService, setSelectedService] = useState(
    initialService || (services.length > 0 ? services[0].name : 'Document Printing (PDF/Word)')
  );
  const [instructions, setInstructions] = useState('');
  const [files, setFiles] = useState<SelectedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Status & submission states
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [errorMessage, setErrorMessage] = useState('');
  const [successData, setSuccessData] = useState<{
    submissionCode: string;
    customerName: string;
    fileCount: number;
    createdAt: string;
    serviceName: string;
  } | null>(null);

  const [copied, setCopied] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  const allowedExts = ['pdf', 'jpg', 'jpeg', 'png', 'doc', 'docx', 'xls', 'xlsx'];
  const maxSizeBytes = 25 * 1024 * 1024;

  const handleFilesAdded = (incomingFiles: FileList | File[]) => {
    setErrorMessage('');
    const newFiles: SelectedFile[] = [];

    for (let i = 0; i < incomingFiles.length; i++) {
      const f = incomingFiles[i];
      const ext = f.name.split('.').pop()?.toLowerCase() || '';

      if (!allowedExts.includes(ext)) {
        setErrorMessage(
          `File "${f.name}" format is not allowed. Supported formats: ${allowedExts.join(', ').toUpperCase()}`
        );
        continue;
      }

      if (f.size > maxSizeBytes) {
        setErrorMessage(
          `File "${f.name}" exceeds the 25MB limit (${(f.size / (1024 * 1024)).toFixed(1)}MB).`
        );
        continue;
      }

      // Check if duplicate
      if (files.some((existing) => existing.name === f.name && existing.size === f.size)) {
        continue;
      }

      newFiles.push({
        file: f,
        id: `${f.name}-${Date.now()}-${Math.random()}`,
        name: f.name,
        size: f.size,
        formattedSize: formatFileSize(f.size),
      });
    }

    setFiles((prev) => [...prev, ...newFiles]);
  };

  const removeFile = (id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!customerName.trim() || customerName.trim().length < 2) {
      setErrorMessage('Please enter your full name.');
      return;
    }

    const cleanPhone = customerPhone.replace(/[^0-9]/g, '');
    if (cleanPhone.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }

    if (files.length === 0) {
      setErrorMessage('Please select or drop at least one document file to upload.');
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(15);

    try {
      const formData = new FormData();
      formData.append('customerName', customerName.trim());
      formData.append('customerPhone', cleanPhone);
      formData.append('serviceName', selectedService);
      formData.append('instructions', instructions.trim());

      const srv = services.find((s) => s.name === selectedService);
      formData.append('serviceId', srv ? srv.id : 'custom-service');

      files.forEach((f) => {
        formData.append('files', f.file);
      });

      // Progress animation simulation
      const interval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(interval);
            return 90;
          }
          return prev + 15;
        });
      }, 150);

      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });

      clearInterval(interval);
      setUploadProgress(100);

      const data = await res.json();

      if (!res.ok) {
        setErrorMessage(data.error || 'Failed to upload documents. Please try again.');
        setIsSubmitting(false);
        setUploadProgress(0);
        return;
      }

      // Success
      setSuccessData({
        submissionCode: data.submissionCode,
        customerName: data.customerName,
        fileCount: data.fileCount,
        createdAt: data.createdAt,
        serviceName: data.serviceName,
      });
      setIsSubmitting(false);
    } catch (err: unknown) {
      setErrorMessage('A network error occurred. Please check your connection and retry.');
      setIsSubmitting(false);
      setUploadProgress(0);
    }
  };

  const copySubmissionCode = () => {
    if (successData?.submissionCode) {
      navigator.clipboard.writeText(successData.submissionCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const resetForm = () => {
    setCustomerName('');
    setCustomerPhone('');
    setInstructions('');
    setFiles([]);
    setErrorMessage('');
    setSuccessData(null);
    setUploadProgress(0);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        
        {/* SUCCESS CONFIRMATION VIEW */}
        {successData ? (
          <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xl overflow-hidden animate-fadeIn">
            
            {/* Top Success Banner */}
            <div className="bg-gradient-to-r from-emerald-600 via-teal-600 to-emerald-700 p-8 sm:p-10 text-white text-center relative">
              <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-4 border border-white/30 shadow-lg backdrop-blur-md">
                <CheckCircle2 className="w-12 h-12 text-white" />
              </div>
              <span className="text-xs uppercase tracking-widest font-bold bg-white/20 px-3 py-1 rounded-full text-emerald-100">
                Submission Confirmed
              </span>
              <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">
                Your Documents Have Been Successfully Submitted!
              </h2>
              <p className="text-emerald-100 text-sm sm:text-base max-w-xl mx-auto mt-2">
                Thank you for choosing Vishal Services. We have received your documents and will process your request shortly.
              </p>
            </div>

            {/* Receipt Details Card */}
            <div className="p-6 sm:p-10 space-y-6">
              
              {/* Submission Code Showcase Box */}
              <div className="bg-blue-50/70 border-2 border-blue-200 rounded-2xl p-6 text-center space-y-3">
                <span className="text-xs font-bold uppercase tracking-wider text-blue-700">
                  Your Unique Submission ID
                </span>
                <div className="flex items-center justify-center gap-3">
                  <span className="font-mono text-2xl sm:text-3xl font-extrabold text-brand-navy tracking-wider">
                    {successData.submissionCode}
                  </span>
                  <button
                    onClick={copySubmissionCode}
                    className="inline-flex items-center gap-1.5 bg-brand-primary hover:bg-blue-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors shadow-xs"
                    title="Copy Submission ID"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copied!' : 'Copy ID'}</span>
                  </button>
                </div>
                <p className="text-xs text-slate-500">
                  Save this ID to check your order status or show it at our counter when collecting your prints.
                </p>
              </div>

              {/* Summary Table */}
              <div className="bg-slate-50 rounded-2xl p-5 border border-slate-200 text-sm space-y-3">
                <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80">
                  <span className="text-slate-500 font-medium">Customer Name:</span>
                  <span className="font-bold text-slate-800">{successData.customerName}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80">
                  <span className="text-slate-500 font-medium">Service Requested:</span>
                  <span className="font-bold text-brand-primary">{successData.serviceName}</span>
                </div>
                <div className="flex justify-between items-center py-1.5 border-b border-slate-200/80">
                  <span className="text-slate-500 font-medium">Uploaded Files:</span>
                  <span className="font-bold text-slate-800">{successData.fileCount} Documents</span>
                </div>
                <div className="flex justify-between items-center py-1.5">
                  <span className="text-slate-500 font-medium">Submission Time:</span>
                  <span className="text-slate-700">
                    {new Date(successData.createdAt).toLocaleTimeString('en-IN', {
                      hour: '2-digit',
                      minute: '2-digit',
                      hour12: true,
                    })}
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-4 pt-2">
                <a
                  href={`/track?code=${encodeURIComponent(successData.submissionCode)}`}
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 bg-brand-primary hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl text-sm transition-all shadow-md shadow-blue-500/20"
                >
                  <FileCheck className="w-4 h-4" />
                  <span>Track This Request</span>
                </a>

                <a
                  href={`https://wa.me/919334930996?text=${encodeURIComponent(
                    `Hello Vishal Services, I have submitted documents with ID: *${successData.submissionCode}* for *${successData.serviceName}*. Please confirm.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full sm:flex-1 inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3.5 px-6 rounded-xl text-sm transition-all shadow-md shadow-emerald-600/20"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Inform on WhatsApp</span>
                </a>
              </div>

              <div className="text-center pt-4">
                <button
                  onClick={resetForm}
                  className="text-xs font-semibold text-slate-500 hover:text-brand-primary underline"
                >
                  Upload Another Document
                </button>
              </div>

            </div>
          </div>
        ) : (
          /* MAIN UPLOAD FORM */
          <div className="space-y-8">
            
            {/* Header Description */}
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-primary bg-blue-50 px-3.5 py-1.5 rounded-full border border-blue-200 inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                DOCUMENT DROP PORTAL
              </span>
              <h1 className="text-3xl sm:text-4xl font-extrabold text-brand-navy tracking-tight">
                Upload Your Documents Here
              </h1>
              <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
                Don&apos;t know how to send an email? No problem! Simply upload your documents here, and Vishal Services will receive them directly.
              </p>
            </div>

            {/* Error Message Alert */}
            {errorMessage && (
              <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start gap-3 text-red-800 text-sm animate-fadeIn">
                <AlertCircle className="w-5 h-5 flex-shrink-0 text-red-500 mt-0.5" />
                <div className="flex-1">
                  <p className="font-semibold">Upload Notice</p>
                  <p className="text-xs mt-0.5 text-red-700">{errorMessage}</p>
                </div>
                <button
                  onClick={() => setErrorMessage('')}
                  className="text-red-400 hover:text-red-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Upload Card */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
              <form onSubmit={handleSubmit} className="p-6 sm:p-10 space-y-8">
                
                {/* 1. Customer Details Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  
                  {/* Customer Name */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      1. Customer Full Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. Rahul Sharma"
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                    />
                  </div>

                  {/* Customer Mobile Number */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      2. Mobile Number (WhatsApp) <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm font-semibold">
                        +91
                      </span>
                      <input
                        type="tel"
                        required
                        maxLength={10}
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="9334930996"
                        className="w-full pl-12 pr-4 py-3 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                      />
                    </div>
                  </div>

                </div>

                {/* 2. Select Service Dropdown */}
                <div className="space-y-1.5">
                  <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    3. Select Service <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={selectedService}
                    onChange={(e) => setSelectedService(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-900 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    {services.map((srv) => (
                      <option key={srv.id} value={srv.name}>
                        [{srv.categoryName}] {srv.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 3. Drag & Drop File Zone */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      4. Upload Documents <span className="text-red-500">*</span>
                    </label>
                    <span className="text-xs text-slate-500 font-medium">
                      Max 25MB each &bull; Multiple files allowed
                    </span>
                  </div>

                  <div
                    onDragOver={(e) => {
                      e.preventDefault();
                      setIsDragging(true);
                    }}
                    onDragLeave={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                    }}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDragging(false);
                      if (e.dataTransfer.files) {
                        handleFilesAdded(e.dataTransfer.files);
                      }
                    }}
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all ${
                      isDragging
                        ? 'border-brand-primary bg-blue-50/80 scale-[1.01]'
                        : 'border-slate-300 hover:border-blue-400 bg-slate-50/70 hover:bg-blue-50/30'
                    }`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".pdf,.jpg,.jpeg,.png,.doc,.docx,.xls,.xlsx"
                      onChange={(e) => {
                        if (e.target.files) {
                          handleFilesAdded(e.target.files);
                        }
                      }}
                      className="hidden"
                    />

                    <div className="w-16 h-16 rounded-2xl bg-white border border-slate-200 text-brand-primary flex items-center justify-center mx-auto mb-3 shadow-sm group-hover:scale-105 transition-transform">
                      <UploadCloud className="w-8 h-8" />
                    </div>

                    <h4 className="text-base font-bold text-slate-900 mb-1">
                      Click to choose files or Drag & Drop here
                    </h4>
                    <p className="text-xs text-slate-500 max-w-sm mx-auto mb-3">
                      Select files from your phone gallery, files app, or computer
                    </p>

                    <div className="inline-flex flex-wrap items-center justify-center gap-1.5 text-[11px] font-semibold text-slate-600 bg-white px-3 py-1.5 rounded-lg border border-slate-200">
                      <span>Supported:</span>
                      <span className="text-blue-600">PDF</span> &bull;
                      <span className="text-blue-600">JPG/PNG</span> &bull;
                      <span className="text-blue-600">DOC/DOCX</span> &bull;
                      <span className="text-blue-600">XLS/XLSX</span>
                    </div>
                  </div>
                </div>

                {/* 4. Selected Files List Preview */}
                {files.length > 0 && (
                  <div className="space-y-3 bg-slate-50 p-4 sm:p-5 rounded-2xl border border-slate-200">
                    <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                      <span>Selected Documents ({files.length} ready):</span>
                      <button
                        type="button"
                        onClick={() => setFiles([])}
                        className="text-red-600 hover:text-red-700 font-semibold"
                      >
                        Remove All
                      </button>
                    </div>

                    <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                      {files.map((file) => (
                        <div
                          key={file.id}
                          className="flex items-center justify-between bg-white p-3 rounded-xl border border-slate-200 text-xs shadow-2xs"
                        >
                          <div className="flex items-center gap-3 overflow-hidden">
                            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center flex-shrink-0">
                              <FileText className="w-4 h-4" />
                            </div>
                            <div className="truncate">
                              <p className="font-semibold text-slate-900 truncate">
                                {file.name}
                              </p>
                              <p className="text-[11px] text-slate-400">{file.formattedSize}</p>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFile(file.id);
                            }}
                            className="p-1.5 text-slate-400 hover:text-red-500 rounded-lg hover:bg-slate-100 transition-colors"
                            title="Remove file"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. Additional Instructions */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      5. Additional Instructions <span className="text-slate-400 font-normal">(Optional)</span>
                    </label>
                    <span className="text-[11px] text-slate-400">e.g. copies, color/BW, paper size</span>
                  </div>
                  <textarea
                    rows={3}
                    value={instructions}
                    onChange={(e) => setInstructions(e.target.value)}
                    placeholder="Example: Please take 2 B/W copies back-to-back on A4 size, and 1 color print of page 1. Spiral binding required."
                    className="w-full px-4 py-3 rounded-xl border border-slate-300 text-slate-900 placeholder:text-slate-400 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  />
                </div>

                {/* Upload Progress Bar if submitting */}
                {isSubmitting && (
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-semibold text-slate-700">
                      <span>Uploading documents securely to Vishal Services...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 transition-all duration-300 rounded-full"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {/* 6. Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting || files.length === 0}
                  className={`w-full py-4 px-6 rounded-2xl font-bold text-base text-white flex items-center justify-center gap-3 transition-all shadow-xl ${
                    isSubmitting || files.length === 0
                      ? 'bg-slate-400 cursor-not-allowed shadow-none'
                      : 'bg-gradient-to-r from-blue-600 via-blue-700 to-indigo-700 hover:from-blue-700 hover:to-indigo-800 shadow-blue-600/30 hover:shadow-blue-600/40 hover:scale-[1.01]'
                  }`}
                >
                  <UploadCloud className="w-5 h-5" />
                  <span>
                    {isSubmitting
                      ? 'Submitting & Dispatching Email...'
                      : `Submit ${files.length} Document${files.length > 1 ? 's' : ''} to Vishal Services`}
                  </span>
                </button>

                {/* Privacy & Security Guarantee */}
                <div className="flex items-center justify-center gap-2 text-xs text-slate-500 pt-1">
                  <ShieldCheck className="w-4 h-4 text-emerald-600" />
                  <span>
                    Bank-grade encryption &bull; Private document vault &bull; Automated 30-day retention purge
                  </span>
                </div>

              </form>
            </div>

            {/* Assistance Box */}
            <div className="bg-blue-50/70 border border-blue-200/80 rounded-2xl p-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm">
              <div className="flex items-center gap-3 text-slate-700">
                <Info className="w-5 h-5 text-blue-600 flex-shrink-0" />
                <span>
                  Having trouble uploading? You can also send your documents directly via WhatsApp!
                </span>
              </div>
              <a
                href="https://wa.me/919334930996?text=Hello%20Vishal%20Services,%20I%20have%20documents%20to%20send%20via%20WhatsApp."
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-4 py-2 rounded-xl flex-shrink-0 transition-colors shadow-2xs"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Send via WhatsApp</span>
              </a>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
