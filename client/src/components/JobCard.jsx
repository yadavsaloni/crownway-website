import { Calendar, MapPin, Briefcase, Users, CheckCircle2, Flame } from 'lucide-react';

export default function JobCard({ job, onApply }) {
  const isUrgent = job.status === 'urgent';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition flex flex-col overflow-hidden">
      {job.poster_url && (
        <div className="h-44 bg-slate-100 overflow-hidden">
          <img src={job.poster_url} alt={job.title} className="w-full h-full object-cover" />
        </div>
      )}

      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-3">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-navy-50 text-navy-800">
            <MapPin className="w-3.5 h-3.5 text-gold-600" />
            {job.country}
          </span>
          {isUrgent ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
              <Flame className="w-3.5 h-3.5 text-amber-600" />
              Urgent Hiring
            </span>
          ) : (
            <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 capitalize">
              {job.status}
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold text-navy-900 mb-1">{job.title}</h3>
        <p className="text-xs font-medium text-slate-500 mb-4">
          {job.company_sector || job.category}
        </p>

        <div className="space-y-2 text-sm text-slate-700 mb-4 flex-1">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-gold-600 shrink-0" />
            <span className="font-semibold text-navy-900">{job.salary_range}</span>
          </div>
          {job.openings_count > 0 && (
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-slate-400 shrink-0" />
              <span>{job.openings_count} Vacancies • {job.category}</span>
            </div>
          )}
          {job.interview_date && (
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
              <span>
                Interview: {job.interview_date} ({job.interview_mode})
              </span>
            </div>
          )}
          {job.benefits && (
            <div className="flex items-start gap-2 pt-1 text-xs text-slate-600">
              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{job.benefits}</span>
            </div>
          )}
        </div>

        {job.requirements && (
          <p className="text-xs text-slate-500 border-t border-slate-100 pt-3 mb-4 line-clamp-2">
            {job.requirements}
          </p>
        )}

        <button
          type="button"
          onClick={() => onApply(job)}
          className="w-full py-2.5 rounded-xl bg-navy-900 hover:bg-navy-800 text-white font-semibold text-sm transition"
        >
          Apply / Submit CV
        </button>
      </div>
    </div>
  );
}
