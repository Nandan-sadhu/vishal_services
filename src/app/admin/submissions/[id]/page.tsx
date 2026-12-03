'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Clock,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Download,
  FolderArchive,
  Phone,
  MessageCircle,
  ArrowLeft,
  Calendar,
  Save,
  Trash2,
  ShieldCheck,
  Check,
  Printer as PrintIcon,
  FileCheck,
} from 'lucide-react';
import { DocumentSubmission, SubmissionStatus, SubmissionStatusHistory } from '@/lib/types';

export default function SubmissionDetailPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [submission, setSubmission] = useState<DocumentSubmission | null>(null);
  const [history, setHistory] = useState<SubmissionStatusHistory[]>([]);
  const [loading, setLoading] = useState(true);

  // Editable fields
  const [status, setStatus] = useState<SubmissionStatus>('RECEIVED');
  const [adminRemarks, setAdminRemarks] = useState('');
  const [internalNotes, setInternalNotes] = useState('');
  const [statusChangeNote, setStatusChangeNote] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Print Job Sheet view modal
  const [showPrintSheet, setShowPrintSheet] = useState(false);

  const fetchDetail = async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/admin/submissions/${params.id}`);
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const data = await res.json();
      if (data.success) {
        setSubmission(data.submission);
        setHistory(data.history || []);
        setStatus(data.submission.status);
        setAdminRemarks(data.submission.adminRemarks || '');
        setInternalNotes(data.submission.internalNotes || '');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDetail();
  }, [params.id]);

  const handleSave = async () => {
    setIsSaving(true);
    setSaveSuccess(false);

    try {
      const res = await fetch(`/api/admin/submissions/${params.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status,
          adminRemarks,
          internalNotes,
          notes: statusChangeNote || undefined,
        }),
      });

      if (res.ok) {
        setSaveSuccess(true);
        setStatusChangeNote('');
        fetchDetail();
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (confirm(`Are you sure you want to delete submission ${submission?.submissionCode} permanently?`)) {
      try {
        const res = await fetch(`/api/admin/submissions/${params.id}`, { method: 'DELETE' });
        if (res.ok) {
          router.push('/admin');
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  if (loading) {
    return <div className="py-20 text-center text-slate-500">Loading submission details...</div>;
  }

  if (!submission) {
    return <div className="py-20 text-center text-red-500">Submission not found.</div>;
  }

  return (
    <div className="space-y-6 pb-16">
      
      {/* Top Action Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <a
          href="/admin"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-slate-900 bg-white border border-slate-200 px-3 py-1.5 rounded-xl shadow-2xs"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Submissions</span>
        </a>

        <div className="flex flex-wrap items-center gap-2">
          {/* Print Job Sheet */}
          <button
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-900 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors shadow-xs"
          >
            <PrintIcon className="w-4 h-4" />
            <span>Print Job Sheet</span>
          </button>

          {/* Download all as ZIP */}
          <a
            href={`/api/admin/submissions/${submission.id}/zip`}
            className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors shadow-xs"
          >
            <FolderArchive className="w-4 h-4" />
            <span>Download All Files (ZIP)</span>
          </a>

          {/* Delete */}
          <button
            onClick={handleDelete}
            className="inline-flex items-center gap-1.5 text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            <span>Delete</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Details & Document List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Customer & File Vault (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          
          {/* Header Card */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[11px] font-mono font-bold uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  {submission.submissionCode}
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 mt-1">
                  {submission.serviceName}
                </h2>
              </div>
              <div className="text-xs text-slate-400">
                Submitted on{' '}
                {new Date(submission.createdAt).toLocaleString('en-IN', {
                  dateStyle: 'medium',
                  timeStyle: 'short',
                })}
              </div>
            </div>

            {/* Customer Details Table */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs sm:text-sm">
              <div>
                <span className="text-slate-400 block text-[11px] uppercase font-bold">
                  Customer Name
                </span>
                <span className="font-bold text-slate-800 text-base">{submission.customerName}</span>
              </div>

              <div>
                <span className="text-slate-400 block text-[11px] uppercase font-bold">
                  Contact Mobile
                </span>
                <div className="flex items-center gap-2 mt-0.5">
                  <a
                    href={`tel:${submission.customerPhone}`}
                    className="font-bold text-slate-800 hover:text-blue-600 hover:underline"
                  >
                    +91 {submission.customerPhone}
                  </a>
                  <a
                    href={`https://wa.me/91${submission.customerPhone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(submission.customerName)},%20this%20is%20Vishal%20Services%20regarding%20your%20document%20submission%20(${submission.submissionCode}).`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white px-2 py-0.5 rounded font-semibold text-xs transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>WhatsApp</span>
                  </a>
                </div>
              </div>
            </div>

            {/* Customer Instructions */}
            <div className="pt-2">
              <span className="text-slate-400 block text-[11px] uppercase font-bold mb-1">
                Customer Instructions
              </span>
              <div className="bg-amber-50/60 border border-amber-200/80 rounded-xl p-3.5 text-xs text-slate-800 leading-relaxed font-medium">
                {submission.instructions || 'No specific instructions provided.'}
              </div>
            </div>
          </div>

          {/* Uploaded Documents List */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-blue-600" />
                <h3 className="font-bold text-slate-900 text-base">
                  Uploaded Documents ({submission.files.length})
                </h3>
              </div>
              <a
                href={`/api/admin/submissions/${submission.id}/zip`}
                className="text-xs font-semibold text-brand-primary hover:underline flex items-center gap-1"
              >
                <FolderArchive className="w-3.5 h-3.5" />
                <span>Download All (ZIP)</span>
              </a>
            </div>

            <div className="space-y-3">
              {submission.files.map((file, i) => (
                <div
                  key={file.id}
                  className="flex items-center justify-between p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white transition-colors text-xs"
                >
                  <div className="flex items-center gap-3 overflow-hidden">
                    <span className="font-mono text-slate-400 font-bold">{i + 1}.</span>
                    <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center flex-shrink-0">
                      <FileText className="w-4 h-4" />
                    </div>
                    <div className="truncate">
                      <p className="font-bold text-slate-900 truncate">{file.originalFilename}</p>
                      <p className="text-[11px] text-slate-400">
                        {(file.fileSize / 1024).toFixed(1)} KB &bull; {file.mimeType}
                      </p>
                    </div>
                  </div>

                  <a
                    href={`/api/admin/documents/${file.id}/download`}
                    className="inline-flex items-center gap-1 bg-white hover:bg-blue-50 text-brand-primary border border-slate-200 hover:border-blue-300 px-3 py-1.5 rounded-lg font-semibold transition-all shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              ))}
            </div>
          </div>

          {/* Audit Status History */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
            <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
              <Clock className="w-4 h-4 text-slate-500" />
              <span>Status Audit Trail</span>
            </h3>

            <div className="space-y-2 text-xs">
              {history.map((h) => (
                <div
                  key={h.id}
                  className="flex items-start justify-between p-2.5 rounded-lg bg-slate-50 border border-slate-100"
                >
                  <div>
                    <span className="font-bold text-slate-800">
                      {h.oldStatus} &rarr; {h.newStatus}
                    </span>
                    <p className="text-[11px] text-slate-500">{h.notes || 'Status changed'}</p>
                  </div>
                  <div className="text-right text-[11px] text-slate-400">
                    <div>{h.changedBy}</div>
                    <div>{new Date(h.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Status & Notes Manager (4 cols) */}
        <div className="lg:col-span-4 space-y-6">
          
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
            <h3 className="font-bold text-slate-900 text-base border-b border-slate-100 pb-3">
              Manage Request Status
            </h3>

            {/* Status Select */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Current Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as SubmissionStatus)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-xs font-bold bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="RECEIVED">Received</option>
                <option value="PENDING_PRINTING">Pending Printing (Queued)</option>
                <option value="PRINTING_IN_PROGRESS">Printing In Progress</option>
                <option value="COMPLETED">Completed (Ready for Pickup)</option>
                <option value="CUSTOMER_CONTACT_REQUIRED">Customer Contact Required</option>
              </select>
            </div>

            {/* Status Change Note */}
            <div className="space-y-1.5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Audit Note for Status Change
              </label>
              <input
                type="text"
                value={statusChangeNote}
                onChange={(e) => setStatusChangeNote(e.target.value)}
                placeholder="e.g. Sent to Canon machine #2"
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Customer Remarks (Visible to customer in track page) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Customer Remarks
                </label>
                <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 px-1.5 py-0.5 rounded">
                  Customer Visible
                </span>
              </div>
              <textarea
                rows={3}
                value={adminRemarks}
                onChange={(e) => setAdminRemarks(e.target.value)}
                placeholder="Message shown to customer on Track Request page..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Internal Notes (Private to Admin) */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Internal Staff Notes
                </label>
                <span className="text-[10px] text-amber-600 font-semibold bg-amber-50 px-1.5 py-0.5 rounded">
                  Staff Only (Hidden)
                </span>
              </div>
              <textarea
                rows={3}
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Operator notes, paper stock used, payment collection..."
                className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            {/* Save Button */}
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="w-full py-3 px-4 rounded-xl font-bold text-xs text-white bg-brand-primary hover:bg-blue-700 transition-all flex items-center justify-center gap-2 shadow-xs"
            >
              {saveSuccess ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" />
                  <span>Updates Saved Successfully!</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>{isSaving ? 'Saving...' : 'Save Status & Remarks'}</span>
                </>
              )}
            </button>

          </div>

        </div>

      </div>

      {/* PRINT-FRIENDLY JOB SHEET (Only visible on window.print()) */}
      <div className="hidden print:block fixed inset-0 bg-white p-8 text-black z-50">
        <div className="border-2 border-black p-6 space-y-4 max-w-2xl mx-auto">
          <div className="text-center border-b-2 border-black pb-3">
            <h1 className="text-2xl font-black">VISHAL SERVICES &ndash; PRINT JOB SHEET</h1>
            <p className="text-xs font-semibold">Digital Service Center &bull; Document Management</p>
          </div>

          <div className="grid grid-cols-2 gap-4 text-sm font-mono">
            <div>
              <strong>SUBMISSION ID:</strong> {submission.submissionCode}
            </div>
            <div>
              <strong>DATE:</strong> {new Date(submission.createdAt).toLocaleString('en-IN')}
            </div>
            <div>
              <strong>CUSTOMER:</strong> {submission.customerName}
            </div>
            <div>
              <strong>MOBILE:</strong> +91 {submission.customerPhone}
            </div>
            <div className="col-span-2">
              <strong>SERVICE:</strong> {submission.serviceName}
            </div>
          </div>

          <div className="border-t border-black pt-3">
            <strong>CUSTOMER INSTRUCTIONS:</strong>
            <p className="text-sm font-mono mt-1 p-2 border border-black min-h-[60px]">
              {submission.instructions || 'Standard print specifications.'}
            </p>
          </div>

          <div className="border-t border-black pt-3">
            <strong>FILES TO PRINT ({submission.files.length}):</strong>
            <ul className="text-xs font-mono list-disc pl-5 mt-1 space-y-1">
              {submission.files.map((f, i) => (
                <li key={i}>
                  {f.originalFilename} ({(f.fileSize / 1024).toFixed(1)} KB)
                </li>
              ))}
            </ul>
          </div>

          <div className="border-t border-black pt-3 flex justify-between text-xs font-mono">
            <div>OPERATOR INITIALS: ____________</div>
            <div>COLLECTED BY CUSTOMER SIGN: ____________</div>
          </div>
        </div>
      </div>

    </div>
  );
}
