import { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Filter, X, ChevronLeft, ChevronRight } from 'lucide-react';
import { getJobs } from '../services/api';
import JobCard from '../components/JobCard';
import Spinner from '../components/Spinner';

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'remote', 'hybrid'];
const CATEGORIES = ['Technology', 'Healthcare', 'Finance', 'Education', 'Marketing', 'Design', 'Sales', 'Engineering', 'Legal', 'HR', 'Operations', 'Other'];
const EXPERIENCES = ['entry', 'mid', 'senior', 'lead', 'manager'];

export default function Jobs() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [jobs, setJobs] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const page = Number(searchParams.get('page') || 1);
  const keyword = searchParams.get('keyword') || '';
  const location = searchParams.get('location') || '';
  const type = searchParams.get('type') || '';
  const category = searchParams.get('category') || '';
  const experience = searchParams.get('experience') || '';

  const fetchJobs = useCallback(() => {
    setLoading(true);
    getJobs({ keyword, location, type, category, experience, page, limit: 12 })
      .then(({ data }) => { setJobs(data.jobs); setTotal(data.total); setPages(data.pages); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [keyword, location, type, category, experience, page]);

  useEffect(() => { fetchJobs(); }, [fetchJobs]);

  const setParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val); else next.delete(key);
    next.set('page', '1');
    setSearchParams(next);
  };

  const clearAll = () => setSearchParams({});

  const hasFilters = type || category || experience;

  const FiltersPanel = () => (
    <div className="space-y-6">
      <div>
        <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wide">Job Type</h3>
        <div className="space-y-2">
          {JOB_TYPES.map((t) => (
            <label key={t} className="flex items-center gap-2 cursor-pointer group">
              <input
                type="radio"
                name="type"
                checked={type === t}
                onChange={() => setParam('type', type === t ? '' : t)}
                className="text-blue-600"
              />
              <span className="text-sm capitalize text-gray-600 group-hover:text-gray-900">{t}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wide">Category</h3>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {CATEGORIES.map((c) => (
            <label key={c} className="flex items-center gap-2 cursor-pointer group">
              <input type="radio" name="category" checked={category === c} onChange={() => setParam('category', category === c ? '' : c)} className="text-blue-600" />
              <span className="text-sm text-gray-600 group-hover:text-gray-900">{c}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-semibold text-gray-900 mb-3 text-sm uppercase tracking-wide">Experience</h3>
        <div className="space-y-2">
          {EXPERIENCES.map((e) => (
            <label key={e} className="flex items-center gap-2 cursor-pointer group">
              <input type="radio" name="experience" checked={experience === e} onChange={() => setParam('experience', experience === e ? '' : e)} className="text-blue-600" />
              <span className="text-sm capitalize text-gray-600 group-hover:text-gray-900">{e} level</span>
            </label>
          ))}
        </div>
      </div>

      {hasFilters && (
        <button onClick={clearAll} className="text-sm text-red-500 hover:text-red-700 flex items-center gap-1">
          <X className="w-4 h-4" /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Search bar */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 mb-6 flex flex-col sm:flex-row gap-3">
        <div className="flex items-center gap-2 flex-1 border border-gray-200 rounded-lg px-3 py-2">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            value={keyword}
            onChange={(e) => setParam('keyword', e.target.value)}
            placeholder="Search jobs..."
            className="flex-1 outline-none text-sm"
          />
        </div>
        <div className="flex items-center gap-2 border border-gray-200 rounded-lg px-3 py-2 sm:w-48">
          <Search className="w-4 h-4 text-gray-400" />
          <input
            value={location}
            onChange={(e) => setParam('location', e.target.value)}
            placeholder="Location..."
            className="flex-1 outline-none text-sm"
          />
        </div>
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="flex items-center gap-2 btn-secondary text-sm md:hidden"
        >
          <Filter className="w-4 h-4" /> Filters {hasFilters && <span className="badge bg-blue-100 text-blue-600">•</span>}
        </button>
      </div>

      <div className="flex gap-6">
        {/* Sidebar filters — desktop */}
        <aside className="hidden md:block w-56 flex-shrink-0">
          <div className="card sticky top-20"><FiltersPanel /></div>
        </aside>

        {/* Mobile sidebar overlay */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-40 md:hidden">
            <div className="absolute inset-0 bg-black/40" onClick={() => setSidebarOpen(false)} />
            <div className="absolute right-0 top-0 h-full w-72 bg-white shadow-xl p-6 overflow-y-auto">
              <div className="flex justify-between mb-4">
                <h2 className="font-semibold">Filters</h2>
                <button onClick={() => setSidebarOpen(false)}><X className="w-5 h-5" /></button>
              </div>
              <FiltersPanel />
            </div>
          </div>
        )}

        {/* Jobs list */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-500">
              {loading ? 'Loading...' : `${total} job${total !== 1 ? 's' : ''} found`}
            </p>
            {hasFilters && (
              <button onClick={clearAll} className="text-xs text-red-500 hover:text-red-700 flex items-center gap-1">
                <X className="w-3 h-3" /> Clear filters
              </button>
            )}
          </div>

          {loading ? (
            <Spinner />
          ) : jobs.length === 0 ? (
            <div className="text-center py-16 text-gray-500">
              <Search className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="font-medium">No jobs found</p>
              <p className="text-sm mt-1">Try adjusting your search or filters</p>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => <JobCard key={job._id} job={job} />)}
            </div>
          )}

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <button
                onClick={() => setParam('page', String(page - 1))}
                disabled={page === 1}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: Math.min(pages, 5) }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setParam('page', String(p))}
                  className={`w-9 h-9 rounded-lg text-sm font-medium transition-colors ${p === page ? 'bg-blue-600 text-white' : 'border border-gray-200 hover:bg-gray-50'}`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setParam('page', String(page + 1))}
                disabled={page === pages}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-40"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
