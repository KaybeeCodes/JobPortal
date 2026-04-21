import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { MapPin, Clock, DollarSign, Briefcase, Globe, Building2, Users, ArrowLeft, Send, Bookmark, BookmarkCheck, Calendar } from 'lucide-react';
import { getJob, applyToJob, saveJob } from '../services/api';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';

const TYPE_COLORS = {
  'full-time': 'bg-green-100 text-green-700',
  'part-time': 'bg-yellow-100 text-yellow-700',
  contract: 'bg-purple-100 text-purple-700',
  internship: 'bg-blue-100 text-blue-700',
  remote: 'bg-indigo-100 text-indigo-700',
  hybrid: 'bg-orange-100 text-orange-700',
};

export default function JobDetail() {
  const { id } = useParams();
  const { user, updateUser } = useAuth();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(false);
  const [showApplyModal, setShowApplyModal] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');

  useEffect(() => {
    getJob(id)
      .then(({ data }) => setJob(data))
      .catch(() => toast.error('Job not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const isSaved = user?.savedJobs?.includes(id);

  const handleSave = async () => {
    if (!user) { toast.error('Please login first'); return; }
    const { data } = await saveJob(id);
    updateUser({ ...user, savedJobs: data.savedJobs });
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) { navigate('/login'); return; }
    if (user.role !== 'jobseeker') { toast.error('Only job seekers can apply'); return; }
    setApplying(true);
    try {
      await applyToJob({ jobId: id, coverLetter });
      toast.success('Application submitted!');
      setShowApplyModal(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to apply');
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <div className="py-20"><Spinner /></div>;
  if (!job) return (
    <div className="max-w-4xl mx-auto px-4 py-16 text-center">
      <p className="text-gray-500">Job not found.</p>
      <Link to="/jobs" className="btn-primary mt-4 inline-block">Back to Jobs</Link>
    </div>
  );

  const salary = job.salary?.min && job.salary?.max
    ? `$${(job.salary.min / 1000).toFixed(0)}k – $${(job.salary.max / 1000).toFixed(0)}k / ${job.salary.period}`
    : 'Not disclosed';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" /> Back to jobs
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header */}
          <div className="card">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-gray-100 flex items-center justify-center overflow-hidden flex-shrink-0">
                {job.company?.logo ? (
                  <img src={job.company.logo} alt={job.company.name} className="w-full h-full object-cover" />
                ) : (
                  <span className="text-2xl font-bold text-gray-400">{job.company?.name?.charAt(0)}</span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <h1 className="text-2xl font-bold text-gray-900">{job.title}</h1>
                <p className="text-gray-500 mt-1">{job.company?.name}</p>
                <div className="flex flex-wrap gap-2 mt-2">
                  <span className={`badge ${TYPE_COLORS[job.type] || 'bg-gray-100 text-gray-600'}`}>{job.type}</span>
                  <span className="badge bg-gray-100 text-gray-600 capitalize">{job.experience} level</span>
                  <span className="badge bg-blue-50 text-blue-600">{job.category}</span>
                  {job.featured && <span className="badge bg-yellow-100 text-yellow-700">Featured</span>}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5 pt-5 border-t border-gray-100">
              {[
                { icon: MapPin, label: 'Location', val: job.location },
                { icon: DollarSign, label: 'Salary', val: salary },
                { icon: Users, label: 'Applicants', val: `${job.applicants?.length || 0} applied` },
                { icon: Calendar, label: 'Deadline', val: job.deadline ? new Date(job.deadline).toLocaleDateString() : 'Open' },
              ].map(({ icon: Icon, label, val }) => (
                <div key={label}>
                  <p className="text-xs text-gray-400 mb-1">{label}</p>
                  <div className="flex items-center gap-1 text-sm font-medium text-gray-700">
                    <Icon className="w-3.5 h-3.5 text-blue-500" />{val}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Description */}
          <div className="card">
            <h2 className="text-lg font-semibold mb-3">Job Description</h2>
            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">{job.description}</p>
          </div>

          {job.responsibilities?.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-3">Responsibilities</h2>
              <ul className="space-y-2">
                {job.responsibilities.map((r, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-600"><span className="text-blue-500 mt-0.5">•</span>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {job.requirements?.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-3">Requirements</h2>
              <ul className="space-y-2">
                {job.requirements.map((r, i) => (
                  <li key={i} className="flex gap-2 text-sm text-gray-600"><span className="text-blue-500 mt-0.5">•</span>{r}</li>
                ))}
              </ul>
            </div>
          )}

          {job.skills?.length > 0 && (
            <div className="card">
              <h2 className="text-lg font-semibold mb-3">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.skills.map((s) => (
                  <span key={s} className="badge bg-blue-50 text-blue-700">{s}</span>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          <div className="card">
            <div className="space-y-3">
              {user?.role === 'jobseeker' && (
                <button onClick={() => setShowApplyModal(true)} className="btn-primary w-full flex items-center justify-center gap-2">
                  <Send className="w-4 h-4" /> Apply Now
                </button>
              )}
              {!user && (
                <button onClick={() => navigate('/login')} className="btn-primary w-full">Login to Apply</button>
              )}
              {user?.role !== 'employer' && (
                <button onClick={handleSave} className="btn-secondary w-full flex items-center justify-center gap-2">
                  {isSaved ? <><BookmarkCheck className="w-4 h-4 text-blue-600" /> Saved</> : <><Bookmark className="w-4 h-4" /> Save Job</>}
                </button>
              )}
            </div>
          </div>

          {/* Company info */}
          <div className="card">
            <h3 className="font-semibold mb-3">About the Company</h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-gray-600">
                <Building2 className="w-4 h-4 text-gray-400" />{job.company?.name}
              </div>
              {job.employer?.company?.industry && (
                <div className="flex items-center gap-2 text-gray-600">
                  <Briefcase className="w-4 h-4 text-gray-400" />{job.employer.company.industry}
                </div>
              )}
              {job.company?.website && (
                <a href={job.company.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-blue-600 hover:underline">
                  <Globe className="w-4 h-4" /> Visit Website
                </a>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Apply Modal */}
      {showApplyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowApplyModal(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
            <h2 className="text-xl font-bold mb-4">Apply for {job.title}</h2>
            <form onSubmit={handleApply} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Cover Letter</label>
                <textarea
                  value={coverLetter}
                  onChange={(e) => setCoverLetter(e.target.value)}
                  rows={6}
                  className="input-field resize-none"
                  placeholder="Tell the employer why you're a great fit..."
                />
              </div>
              <div className="flex gap-3">
                <button type="button" onClick={() => setShowApplyModal(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={applying} className="btn-primary flex-1">
                  {applying ? 'Submitting...' : 'Submit Application'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
