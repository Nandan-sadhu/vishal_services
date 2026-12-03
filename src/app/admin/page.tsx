'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import {
  FileText,
  Clock,
  Printer,
  CheckCircle2,
  AlertTriangle,
  Search,
  Filter,
  Download,
  FolderArchive,
  Phone,
  MessageCircle,
  Eye,
  Trash2,
  RefreshCw,
  Users,
  Sparkles,
} from 'lucide-react';
import { DocumentSubmission, SubmissionStatus } from '@/lib/types';

export default function AdminDashboardPage() {
  const router = useRouter();
  const [submissions, setSubmissions] = useState<DocumentSubmission[]>([]);
  const [stats, setStats] = useState({
    totalSubmissions: 0,
    todaySubmissions: 0,
    pendingRequests: 0,
    inProgressRequests: 0,
    completedRequests: 0,
    totalCustomers: 0,
  });
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('ALL');
  const [selectedService, setSelectedService] = useState('ALL');

  const fetchSubmissions = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (search) params.append('search', search);
      if (selectedStatus && selectedStatus !== 'ALL') params.append('status', selectedStatus);
      if (selectedService && selectedService !== 'ALL') params.append('service', selectedService);

      const res = await fetch(`/api/admin/submissions?${params.toString()}`);
      if (res.status === 401) {
        router.push('/admin/login');
        return;
      }
      const data = await res.json();
      if (data.success) {
        setSubmissions(data.submissions);
        setStats(data.stats);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, [selectedStatus, selectedService]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchSubmissions();
  };

  const handleQuickStatusChange = async (id: string, newStatus: SubmissionStatus) => {
    try {
      const res = await fetch(`/api/admin/submissions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        fetchSubmissions();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: string, code: string) => {
    if (confirm(`Are you sure you want to delete submission ${code} and all attached files?`)) {
      try {
        const res = await fetch(`/api/admin/submissions/${id}`, { method: 'DELETE' });
        if (res.ok) {
          fetchSubmissions();
        }
      } catch (err) {
        console.error(err);
      }
    }
  };

  const getStatusBadge = (status: SubmissionStatus) => {
    switch (status) {
      case 'RECEIVED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-blue-100 text-blue-800 px-2.5 py-1 rounded-full">
            <Clock className="w-3 h-3" />
            <span>Received</span>
          </span>
        );
      case 'PENDING_PRINTING':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full">
            <Clock className="w-3 h-3" />
            <span>Pending Print</span>
          </span>
        );
      case 'PRINTING_IN_PROGRESS':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-indigo-100 text-indigo-800 px-2.5 py-1 rounded-full">
            <Printer className="w-3 h-3 animate-pulse" />
            <span>Printing</span>
          </span>
        );
      case 'COMPLETED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-emerald-100 text-emerald-800 px-2.5 py-1 rounded-full">
            <CheckCircle2 className="w-3 h-3" />
            <span>Completed</span>
          </span>
        );
      case 'CUSTOMER_CONTACT_REQUIRED':
        return (
          <span className="inline-flex items-center gap-1 text-[11px] font-bold bg-red-100 text-red-800 px-2.5 py-1 rounded-full">
            <AlertTriangle className="w-3 h-3" />
            <span>Contact Req.</span>
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      
      {/* 1. Overview Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
        
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-semibold text-slate-500">Total Uploads</div>
          <div className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalSubmissions}</div>
          <div className="text-[10px] text-blue-600 font-medium mt-1">All time records</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-semibold text-slate-500">Today&apos;s Jobs</div>
          <div className="text-2xl font-extrabold text-blue-600 mt-1">{stats.todaySubmissions}</div>
          <div className="text-[10px] text-emerald-600 font-medium mt-1">Uploaded today</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-semibold text-slate-500">Queue (Pending)</div>
          <div className="text-2xl font-extrabold text-amber-600 mt-1">{stats.pendingRequests}</div>
          <div className="text-[10px] text-amber-700 font-medium mt-1">Awaiting print</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-semibold text-slate-500">In Progress</div>
          <div className="text-2xl font-extrabold text-indigo-600 mt-1">{stats.inProgressRequests}</div>
          <div className="text-[10px] text-indigo-700 font-medium mt-1">On machine</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-semibold text-slate-500">Completed</div>
          <div className="text-2xl font-extrabold text-emerald-600 mt-1">{stats.completedRequests}</div>
          <div className="text-[10px] text-emerald-700 font-medium mt-1">Ready/Delivered</div>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-2xs">
          <div className="text-xs font-semibold text-slate-500">Customers</div>
          <div className="text-2xl font-extrabold text-purple-600 mt-1">{stats.totalCustomers}</div>
          <div className="text-[10px] text-purple-700 font-medium mt-1">Registered clients</div>
        </div>

      </div>

      {/* 2. Search & Filter Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Search */}
        <form onSubmit={handleSearchSubmit} className="w-full md:w-auto flex-1 max-w-md flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by ID, Customer Name, or Mobile..."
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          <button
            type="submit"
            className="bg-brand-primary text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors"
          >
            Search
          </button>
        </form>

        {/* Filters */}
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          {/* Status filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-300 text-xs font-medium bg-white text-slate-700 focus:outline-none"
          >
            <option value="ALL">All Statuses</option>
            <option value="RECEIVED">Received</option>
            <option value="PENDING_PRINTING">Pending Print</option>
            <option value="PRINTING_IN_PROGRESS">Printing In Progress</option>
            <option value="COMPLETED">Completed</option>
            <option value="CUSTOMER_CONTACT_REQUIRED">Contact Required</option>
          </select>

          <button
            onClick={() => {
              setSearch('');
              setSelectedStatus('ALL');
              setSelectedService('ALL');
              fetchSubmissions();
            }}
            className="p-2 text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-100 transition-colors"
            title="Refresh submissions"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>

      </div>

      {/* 3. Submissions Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm text-slate-600">
            <thead className="bg-slate-50 text-slate-400 uppercase text-[10px] font-bold border-b border-slate-200">
              <tr>
                <th className="py-3.5 px-4">Ref Code</th>
                <th className="py-3.5 px-4">Customer Details</th>
                <th className="py-3.5 px-4">Service & Files</th>
                <th className="py-3.5 px-4">Current Status</th>
                <th className="py-3.5 px-4">Submitted At</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    Loading records...
                  </td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-slate-400">
                    No document submissions found matching your filters.
                  </td>
                </tr>
              ) : (
                submissions.map((sub) => (
                  <tr key={sub.id} className="hover:bg-blue-50/40 transition-colors">
                    
                    {/* Code */}
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900 whitespace-nowrap">
                      <a
                        href={`/admin/submissions/${sub.id}`}
                        className="text-brand-primary hover:underline"
                      >
                        {sub.submissionCode}
                      </a>
                    </td>

                    {/* Customer */}
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{sub.customerName}</div>
                      <div className="flex items-center gap-2 text-xs text-slate-500 mt-0.5">
                        <a href={`tel:${sub.customerPhone}`} className="hover:underline">
                          {sub.customerPhone}
                        </a>
                        <a
                          href={`https://wa.me/91${sub.customerPhone.replace(/[^0-9]/g, '')}?text=Hello%20${encodeURIComponent(sub.customerName)},%20regarding%20your%20document%20submission%20${sub.submissionCode}%20at%20Vishal%20Services.`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-emerald-600 hover:text-emerald-700"
                          title="Message on WhatsApp"
                        >
                          <MessageCircle className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    </td>

                    {/* Service & Files */}
                    <td className="py-3.5 px-4">
                      <div className="font-medium text-slate-800 line-clamp-1">{sub.serviceName}</div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        {sub.files.length} File{sub.files.length > 1 ? 's' : ''} attached
                        {sub.instructions && (
                          <span className="ml-1 text-blue-600 font-semibold">&bull; Has Instructions</span>
                        )}
                      </div>
                    </td>

                    {/* Status & Quick Change */}
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        {getStatusBadge(sub.status)}
                        
                        {/* Quick dropdown */}
                        <select
                          value={sub.status}
                          onChange={(e) =>
                            handleQuickStatusChange(sub.id, e.target.value as SubmissionStatus)
                          }
                          className="text-[11px] border border-slate-200 rounded px-1.5 py-0.5 bg-white text-slate-700 focus:outline-none"
                        >
                          <option value="RECEIVED">Received</option>
                          <option value="PENDING_PRINTING">Pending Print</option>
                          <option value="PRINTING_IN_PROGRESS">Printing</option>
                          <option value="COMPLETED">Completed</option>
                          <option value="CUSTOMER_CONTACT_REQUIRED">Contact Req.</option>
                        </select>
                      </div>
                    </td>

                    {/* Date */}
                    <td className="py-3.5 px-4 text-xs text-slate-500 whitespace-nowrap">
                      {new Date(sub.createdAt).toLocaleString('en-IN', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </td>

                    {/* Actions */}
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        
                        {/* Open submission */}
                        <a
                          href={`/admin/submissions/${sub.id}`}
                          className="p-1.5 bg-blue-50 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors"
                          title="Open Submission & Files"
                        >
                          <Eye className="w-4 h-4" />
                        </a>

                        {/* Download ZIP */}
                        <a
                          href={`/api/admin/submissions/${sub.id}/zip`}
                          className="p-1.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-lg transition-colors"
                          title="Download All Files as ZIP"
                        >
                          <FolderArchive className="w-4 h-4" />
                        </a>

                        {/* Delete */}
                        <button
                          onClick={() => handleDelete(sub.id, sub.submissionCode)}
                          className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Submission"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
