import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Briefcase,
  FileText,
  MessageSquare,
  FileCheck,
  BookOpen,
  Plane,
  ShieldCheck,
  Flame,
  ArrowRight,
} from 'lucide-react';
import api from '../../api/client';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/admin/stats')
      .then((res) => setData(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="py-12 text-slate-500">Loading dashboard...</div>;

  const c = data?.counts || {};

  const cards = [
    {
      label: 'Contact Enquiries',
      value: c.contactEnquiries ?? 0,
      sub: `${c.pendingContactEnquiries ?? 0} pending`,
      icon: MessageSquare,
      to: '/admin/enquiries?tab=contact',
      color: 'bg-amber-500 text-navy-950',
    },
    {
      label: 'Visa Applications',
      value: c.visaCasesCount ?? 0,
      sub: `${c.visaEnquiries ?? 0} total requests`,
      icon: FileCheck,
      to: '/admin/tracking?type=Visa',
      color: 'bg-indigo-600 text-white',
    },
    {
      label: 'Passport Cases',
      value: c.passportCasesCount ?? 0,
      sub: `${c.passportEnquiries ?? 0} total requests`,
      icon: BookOpen,
      to: '/admin/tracking?type=Passport',
      color: 'bg-sky-600 text-white',
    },
    {
      label: 'Travel & Ticketing',
      value: c.travelCasesCount ?? 0,
      sub: `${c.travelEnquiries ?? 0} total requests`,
      icon: Plane,
      to: '/admin/tracking?type=Travel',
      color: 'bg-teal-600 text-white',
    },
    {
      label: 'Open Gulf Vacancies',
      value: c.openJobs ?? 0,
      sub: `${c.urgentJobs ?? 0} urgent`,
      icon: Briefcase,
      to: '/admin/jobs',
      color: 'bg-navy-900 text-gold-400',
    },
    {
      label: 'Candidate CVs',
      value: c.totalApplications ?? 0,
      sub: `${c.newApplications ?? 0} new`,
      icon: FileText,
      to: '/admin/applications',
      color: 'bg-emerald-600 text-white',
    },
    {
      label: 'Ready OTP Downloads',
      value: c.readyDocsCount ?? 0,
      sub: 'Approved Visa/Docs',
      icon: ShieldCheck,
      to: '/admin/tracking',
      color: 'bg-purple-600 text-white',
    },
    {
      label: 'Company Certificates',
      value: c.companyDocumentsCount ?? 0,
      sub: 'MSME / COI / GST',
      icon: ShieldCheck,
      to: '/admin/cms',
      color: 'bg-slate-800 text-gold-400',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900">Admin Dashboard</h1>
          <p className="text-sm text-slate-500">
            Separated counts for Contact, Visa, Passport, Travel, Gulf Vacancies & Company Documents
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            to="/admin/jobs"
            className="px-4 py-2 rounded-xl bg-navy-900 text-white text-sm font-semibold hover:bg-navy-800"
          >
            + Post New Vacancy
          </Link>
          <Link
            to="/admin/cms"
            className="px-4 py-2 rounded-xl border border-slate-300 bg-white text-navy-900 text-sm font-semibold hover:bg-slate-50"
          >
            Countries & MSME/COI/GST
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              to={card.to}
              className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex items-start justify-between"
            >
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">{card.label}</p>
                <p className="text-3xl font-extrabold text-navy-900 mt-1">{card.value}</p>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                  <Flame className="w-3 h-3 text-gold-600" />
                  <span>{card.sub}</span>
                </p>
              </div>
              <div className={`w-11 h-11 rounded-xl flex items-center justify-center ${card.color}`}>
                <Icon className="w-5 h-5" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-navy-900">Recent Candidate Applications</h2>
            <Link
              to="/admin/applications"
              className="text-xs font-semibold text-navy-700 hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data?.recentApplications?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentApplications.map((app) => (
                <div key={app.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-navy-900">{app.candidate_name}</p>
                    <p className="text-xs text-slate-500">
                      {app.job_title ? `${app.job_title} (${app.job_country})` : 'General CV'} • {app.phone}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-700 capitalize">
                    {app.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-4">No applications yet.</p>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-navy-900">Recent Contact & Service Leads</h2>
            <Link
              to="/admin/enquiries"
              className="text-xs font-semibold text-navy-700 hover:underline inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          {data?.recentEnquiries?.length ? (
            <div className="divide-y divide-slate-100">
              {data.recentEnquiries.map((enq) => (
                <div key={enq.id} className="py-3 flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-navy-900">{enq.name}</p>
                    <p className="text-xs text-slate-500">
                      [{enq.enquiry_source || 'contact'}] {enq.service_type} ({enq.custom_country || enq.country_interest || 'General'})
                    </p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-800 capitalize">
                    {enq.status}
                  </span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-4">No enquiries yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
