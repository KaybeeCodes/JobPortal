import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  getMyApplications, getEmployerJobs, getJobApplications,
  deleteJob, updateApplicationStatus, withdrawApplication,
  createJob, updateJob
} from '../services/api';
import {
  Briefcase, Plus, Eye, Trash2, Edit, ChevronDown, ChevronUp,
  CheckCircle, XCircle, Clock, AlertCircle, MapPin
} from 'lucide-react';
import toast from 'react-hot-toast';
import Spinner from '../components/Spinner';

const STATUS_COLORS = {
  pending: 'bg-yellow-100 text-yellow-700',
  reviewing: 'bg-blue-100 text-blue-700',
  shortlisted: 'bg-indigo-100 text-indigo-700',
  interviewed: 'bg-purple-100 text-purple-700',
  offered: 'bg-green-100 text-green-700',
  rejected: 'bg-red-100 text-red-700',
  withdrawn: 'bg-gray-100 text-gray-600',
};

const JOB_TYPES = ['full-time', 'part-time', 'contract', 'internship', 'remote', 'hybrid'];
const CATEGORIES = ['Technology', 'Healthcare', 'Finance', 'Education', 'Marketing', 'Design', 'Sales', 'Engineering', 'Legal', 'HR', 'Operations', 'Other'];
const EXPERIENCES = ['entry', 'mid', 'senior', 'lead', 'manager'];

const BLANK_JOB = {
  title: '', description: '', location: '', type: 'full-time', category: 'Technology',
  experience: 'mid', requirements: '', responsibilities: '', skills: '',
  salary: { min: '', max: '', currency: 'USD', period: 'yearly' },
  deadline: '', featured: false, status: 'active',
};

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const isEmployer = user?.role === 'employer';

  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedJob, setExpandedJob] = useState(null);
  const [jobApplicants, setJobApplicants] = useState({});
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [jobForm, setJobForm] = useState(BLANK_JOB);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!user) { navigate('/login'); return; }
    if (isEmployer) {
      getEmployerJobs().then(({ data }) => setJobs(data)).finally(() => setLoading(false));
    } else {
      getMyApplications().then(({ data }) => setApplications(data)).finally(() => setLoading(false));
    }
  }, [user, isEmployer, navigate]);

  const loadApplicants = async (jobId) => {
    if (jobApplicants[jobId]) { setExpandedJob(expandedJob === jobId ? null : jobId); return; }
    try {
      const { data } = await getJobApplications(jobId);
      setJobApplicants((p) => ({ ...p, [jobId]: data }));
      setExpandedJob(jobId);
    } catch { toast.error('Failed to load applicants'); }
  };

  const handleDeleteJob = async (id) => {
    if (!window.confirm('Delete this job?')) return;
    try {
      await deleteJob(id);
      setJobs((j) => j.filter((x) => x._id !== id));
      toast.success('Job deleted');
    } catch { toast.error('Failed to delete job'); }
  };

  const handleStatusChange = async (appId, jobId, status) => {
    try {
      await updateApplicationStatus(appId, { status });
      setJobApplicants((p) => ({
        ...p,
        [jobId]: p[jobId].map((a) => a._id === appId ? { ...a, status } : a),
      }));
      toast.success('Status updated');
    } catch { toast.error('Failed to update status'); }
  };

  const handleWithdraw = async (id) => {
    if (!window.confirm('Withdraw this application?')) return;
    try {
      await withdrawApplication(id);
      setApplications((a) => a.filter((x) => x._id !== id));
      toast.success('Application withdrawn');
    } catch { toast.error('Failed to withdraw'); }
  };

  const openJobForm = (job = null) => {
    if (job) {
      setJobForm({
        ...job,
        requirements: (job.requirements || []).join('\n'),
        responsibilities: (job.responsibilities || []).join('\n'),
        skills: (job.skills || []).join(', '),
        salary: job.salary || BLANK_JOB.salary,
        deadline: job.deadline ? job.deadline.split('T')[0] : '',
      });
      setEditingJob(job._id);
    } else {
      setJobForm(BLANK_JOB);
      setEditingJob(null);
    }
    setShowJobForm(true);
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...jobForm,
      requirements: jobForm.requirements.split('\n').filter(Boolean),
      responsibilities: jobForm.responsibilities.split('\n').filter(Boolean),
      skills: jobForm.skills.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      if (editingJob) {
        const { data } = await updateJob(editingJob, payload);
        setJobs((j) => j.map((x) => x._id === editingJob ? data : x));
        toast.success('Job updated!');
      } else {
        const { data } = await createJob(payload);
        setJobs((j) => [data, ...j]);
        toast.success('Job posted!');
      }
      setShowJobForm(false);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save job');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-20"><Spinner /></div>;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            {isEmployer ? `${jobs.length} job${jobs.length !== 1 ? 's' : ''} posted` : `${applications.length} application${applications.length !== 1 ? 's' : ''}`}
          </p>
        </div>
        {isEmployer && (
          <button onClick={() => openJobForm()} className="btn-primary flex items-center gap-2">
            <Plus className="w-4 h-4" /> Post Job
          </button>
        )}
      </div>

      {/* Employer view */}
      {isEmployer && (
        <div className="space-y-4">
          {jobs.length === 0 ? (
            <div className="card text-center py-12">
              <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="font-medium text-gray-700">No jobs posted yet</p>
              <button onClick={() => openJobForm()} className="btn-primary mt-4">Post Your First Job</button>
            </div>
          ) : (
            jobs.map((job) => (
              <div key={job._id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-gray-900">{job.title}</h3>
                      <span className={`badge ${job.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>{job.status}</span>
                    </div>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-500">
                      <span className="flex items-center gap-1"><MapPin className="w-3 h-3" />{job.location}</span>
                      <span>{job.applicants?.length || 0} applicants</span>
                      <span className="capitalize">{job.type}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Link to={`/jobs/${job._id}`} className="p-2 rounded-lg hover:bg-gray-100 text-gray-400 hover:text-gray-600" title="View"><Eye className="w-4 h-4" /></Link>
                    <button onClick={() => openJobForm(job)} className="p-2 rounded-lg hover:bg-blue-50 text-gray-400 hover:text-blue-600" title="Edit"><Edit className="w-4 h-4" /></button>
                    <button onClick={() => handleDeleteJob(job._id)} className="p-2 rounded-lg hover:bg-red-50 text-gray-400 hover:text-red-600" title="Delete"><Trash2 className="w-4 h-4" /></button>
                    <button
                      onClick={() => loadApplicants(job._id)}
                      className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-50 text-blue-600 text-sm font-medium hover:bg-blue-100 transition-colors"
                    >
                      Applicants {expandedJob === job._id ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                  </div>
                </div>

                {expandedJob === job._id && jobApplicants[job._id] && (
                  <div className="mt-4 pt-4 border-t border-gray-100">
                    {jobApplicants[job._id].length === 0 ? (
                      <p className="text-sm text-gray-400 text-center py-4">No applications yet</p>
                    ) : (
                      <div className="space-y-3">
                        {jobApplicants[job._id].map((app) => (
                          <div key={app._id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                            <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-semibold text-xs flex-shrink-0">
                              {app.applicant?.name?.charAt(0)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900 truncate">{app.applicant?.name}</p>
                              <p className="text-xs text-gray-500 truncate">{app.applicant?.email}</p>
                            </div>
                            <span className={`badge ${STATUS_COLORS[app.status]}`}>{app.status}</span>
                            <select
                              value={app.status}
                              onChange={(e) => handleStatusChange(app._id, job._id, e.target.value)}
                              className="text-xs border border-gray-200 rounded-lg px-2 py-1 outline-none"
                            >
                              {['pending','reviewing','shortlisted','interviewed','offered','rejected'].map((s) => (
                                <option key={s} value={s}>{s}</option>
                              ))}
                            </select>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* Job seeker view */}
      {!isEmployer && (
        <div className="space-y-4">
          {applications.length === 0 ? (
            <div className="card text-center py-12">
              <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p className="font-medium text-gray-700">No applications yet</p>
              <Link to="/jobs" className="btn-primary mt-4 inline-block">Browse Jobs</Link>
            </div>
          ) : (
            applications.map((app) => (
              <div key={app._id} className="card">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 truncate">
                      <Link to={`/jobs/${app.job?._id}`} className="hover:text-blue-600">
                        {app.job?.title}
                      </Link>
                    </h3>
                    <p className="text-sm text-gray-500 mt-0.5">{app.job?.company?.name}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className={`badge ${STATUS_COLORS[app.status]}`}>{app.status}</span>
                      <span className="text-xs text-gray-400">
                        Applied {new Date(app.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                  {app.status === 'pending' && (
                    <button onClick={() => handleWithdraw(app._id)} className="btn-danger text-xs py-1.5 px-3 flex-shrink-0">
                      Withdraw
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Post/Edit Job Modal */}
      {showJobForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto">
          <div className="absolute inset-0 bg-black/50" onClick={() => setShowJobForm(false)} />
          <div className="relative bg-white rounded-2xl shadow-xl w-full max-w-2xl my-8">
            <div className="p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold">{editingJob ? 'Edit Job' : 'Post a New Job'}</h2>
            </div>
            <form onSubmit={handleJobSubmit} className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-sm font-medium mb-1">Job Title *</label>
                  <input value={jobForm.title} onChange={(e) => setJobForm({ ...jobForm, title: e.target.value })} required className="input-field" placeholder="e.g. Senior React Developer" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Location *</label>
                  <input value={jobForm.location} onChange={(e) => setJobForm({ ...jobForm, location: e.target.value })} required className="input-field" placeholder="e.g. New York, NY" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Job Type *</label>
                  <select value={jobForm.type} onChange={(e) => setJobForm({ ...jobForm, type: e.target.value })} className="input-field">
                    {JOB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Category *</label>
                  <select value={jobForm.category} onChange={(e) => setJobForm({ ...jobForm, category: e.target.value })} className="input-field">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Experience Level *</label>
                  <select value={jobForm.experience} onChange={(e) => setJobForm({ ...jobForm, experience: e.target.value })} className="input-field">
                    {EXPERIENCES.map((e) => <option key={e} value={e}>{e} level</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Min Salary (USD)</label>
                  <input type="number" value={jobForm.salary.min} onChange={(e) => setJobForm({ ...jobForm, salary: { ...jobForm.salary, min: e.target.value } })} className="input-field" placeholder="50000" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Max Salary (USD)</label>
                  <input type="number" value={jobForm.salary.max} onChange={(e) => setJobForm({ ...jobForm, salary: { ...jobForm.salary, max: e.target.value } })} className="input-field" placeholder="80000" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Application Deadline</label>
                  <input type="date" value={jobForm.deadline} onChange={(e) => setJobForm({ ...jobForm, deadline: e.target.value })} className="input-field" />
                </div>
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="featured" checked={jobForm.featured} onChange={(e) => setJobForm({ ...jobForm, featured: e.target.checked })} className="w-4 h-4 text-blue-600" />
                  <label htmlFor="featured" className="text-sm font-medium">Featured job</label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Description *</label>
                <textarea value={jobForm.description} onChange={(e) => setJobForm({ ...jobForm, description: e.target.value })} required rows={4} className="input-field resize-none" placeholder="Describe the role..." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Requirements (one per line)</label>
                <textarea value={jobForm.requirements} onChange={(e) => setJobForm({ ...jobForm, requirements: e.target.value })} rows={3} className="input-field resize-none" placeholder="5+ years of experience..." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Responsibilities (one per line)</label>
                <textarea value={jobForm.responsibilities} onChange={(e) => setJobForm({ ...jobForm, responsibilities: e.target.value })} rows={3} className="input-field resize-none" placeholder="Lead the frontend team..." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Skills (comma separated)</label>
                <input value={jobForm.skills} onChange={(e) => setJobForm({ ...jobForm, skills: e.target.value })} className="input-field" placeholder="React, TypeScript, Node.js" />
              </div>

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowJobForm(false)} className="btn-secondary flex-1">Cancel</button>
                <button type="submit" disabled={saving} className="btn-primary flex-1">
                  {saving ? 'Saving...' : editingJob ? 'Update Job' : 'Post Job'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
