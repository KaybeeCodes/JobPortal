import { Link } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Bookmark, BookmarkCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { saveJob } from '../services/api';
import toast from 'react-hot-toast';

const TYPE_COLORS = {
  'full-time': 'bg-green-100 text-green-700',
  'part-time': 'bg-yellow-100 text-yellow-700',
  contract: 'bg-purple-100 text-purple-700',
  internship: 'bg-blue-100 text-blue-700',
  remote: 'bg-indigo-100 text-indigo-700',
  hybrid: 'bg-orange-100 text-orange-700',
};

const EXP_LABELS = {
  entry: 'Entry Level', mid: 'Mid Level', senior: 'Senior', lead: 'Lead', manager: 'Manager',
};

export default function JobCard({ job, onSaveToggle }) {
  const { user } = useAuth();
  const isSaved = user?.savedJobs?.includes(job._id);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!user) { toast.error('Please login to save jobs'); return; }
    try {
      const { data } = await saveJob(job._id);
      if (onSaveToggle) onSaveToggle(data.savedJobs);
    } catch {
      toast.error('Failed to save job');
    }
  };

  const salary =
    job.salary?.min && job.salary?.max
      ? `$${(job.salary.min / 1000).toFixed(0)}k – $${(job.salary.max / 1000).toFixed(0)}k`
      : job.salary?.min
      ? `From $${(job.salary.min / 1000).toFixed(0)}k`
      : 'Not disclosed';

  const daysAgo = Math.floor((Date.now() - new Date(job.createdAt)) / 86400000);
  const timeAgo = daysAgo === 0 ? 'Today' : daysAgo === 1 ? 'Yesterday' : `${daysAgo}d ago`;

  return (
    <Link to={`/jobs/${job._id}`} className="block">
      <div className="card hover:shadow-md hover:border-blue-200 transition-all duration-200 group">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3 flex-1 min-w-0">
            {/* Company logo */}
            <div className="w-12 h-12 rounded-lg bg-gray-100 flex items-center justify-center flex-shrink-0 overflow-hidden">
              {job.company?.logo ? (
                <img src={job.company.logo} alt={job.company.name} className="w-full h-full object-cover" />
              ) : (
                <span className="text-lg font-bold text-gray-400">
                  {job.company?.name?.charAt(0) || 'C'}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <h3 className="font-semibold text-gray-900 group-hover:text-blue-600 transition-colors truncate">
                {job.title}
              </h3>
              <p className="text-sm text-gray-500 truncate">{job.company?.name}</p>
            </div>
          </div>

          {/* Save button */}
          {user?.role === 'jobseeker' && (
            <button
              onClick={handleSave}
              className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600 transition-colors flex-shrink-0"
              title={isSaved ? 'Unsave' : 'Save job'}
            >
              {isSaved ? <BookmarkCheck className="w-4 h-4 text-blue-600" /> : <Bookmark className="w-4 h-4" />}
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mt-3">
          <span className={`badge ${TYPE_COLORS[job.type] || 'bg-gray-100 text-gray-600'}`}>
            {job.type}
          </span>
          <span className="badge bg-gray-100 text-gray-600">{EXP_LABELS[job.experience] || job.experience}</span>
          {job.featured && <span className="badge bg-yellow-100 text-yellow-700">Featured</span>}
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-3 text-xs text-gray-500">
          <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
          <span className="flex items-center gap-1"><DollarSign className="w-3 h-3" />{salary}</span>
          <span className="flex items-center gap-1 ml-auto"><Clock className="w-3 h-3" />{timeAgo}</span>
        </div>
      </div>
    </Link>
  );
}
