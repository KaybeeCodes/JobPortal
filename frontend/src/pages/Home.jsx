import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, TrendingUp, Users, Briefcase, Building2, ArrowRight } from 'lucide-react';
import { getFeaturedJobs } from '../services/api';
import JobCard from '../components/JobCard';
import Spinner from '../components/Spinner';

const CATEGORIES = [
  { label: 'Technology', icon: '💻', count: '2.4k+' },
  { label: 'Healthcare', icon: '🏥', count: '1.1k+' },
  { label: 'Finance', icon: '💰', count: '890+' },
  { label: 'Design', icon: '🎨', count: '650+' },
  { label: 'Marketing', icon: '📈', count: '720+' },
  { label: 'Engineering', icon: '⚙️', count: '1.3k+' },
  { label: 'Education', icon: '🎓', count: '540+' },
  { label: 'Sales', icon: '🤝', count: '980+' },
];

const STATS = [
  { label: 'Active Jobs', value: '10,000+', icon: Briefcase },
  { label: 'Companies', value: '2,500+', icon: Building2 },
  { label: 'Job Seekers', value: '50,000+', icon: Users },
  { label: 'Placements', value: '8,000+', icon: TrendingUp },
];

export default function Home() {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [featuredJobs, setFeaturedJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    getFeaturedJobs()
      .then(({ data }) => setFeaturedJobs(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword) params.set('keyword', keyword);
    if (location) params.set('location', location);
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
            Find Your <span className="text-yellow-300">Dream Job</span> Today
          </h1>
          <p className="text-blue-100 text-lg mb-8 max-w-2xl mx-auto">
            Connect with top companies and discover opportunities that match your skills and aspirations.
          </p>

          <form onSubmit={handleSearch} className="bg-white rounded-2xl p-2 flex flex-col sm:flex-row gap-2 shadow-xl max-w-2xl mx-auto">
            <div className="flex items-center gap-2 flex-1 px-3">
              <Search className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="Job title, skill, or keyword"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                className="flex-1 py-2 text-gray-900 outline-none text-sm"
              />
            </div>
            <div className="w-px bg-gray-200 hidden sm:block" />
            <div className="flex items-center gap-2 flex-1 px-3">
              <MapPin className="w-5 h-5 text-gray-400 flex-shrink-0" />
              <input
                type="text"
                placeholder="City, state, or remote"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="flex-1 py-2 text-gray-900 outline-none text-sm"
              />
            </div>
            <button type="submit" className="btn-primary rounded-xl px-6 py-2.5 text-sm whitespace-nowrap">
              Search Jobs
            </button>
          </form>

          <p className="text-blue-200 text-sm mt-4">
            Popular: <span className="text-white">React Developer · Data Scientist · Product Manager · UX Designer</span>
          </p>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-gray-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {STATS.map(({ label, value, icon: Icon }) => (
              <div key={label} className="text-center">
                <div className="flex justify-center mb-2">
                  <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center">
                    <Icon className="w-5 h-5 text-blue-600" />
                  </div>
                </div>
                <div className="text-2xl font-bold text-gray-900">{value}</div>
                <div className="text-sm text-gray-500">{label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-16 px-4 max-w-7xl mx-auto">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900">Browse by Category</h2>
          <p className="text-gray-500 mt-2">Explore jobs across all industries</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {CATEGORIES.map(({ label, icon, count }) => (
            <button
              key={label}
              onClick={() => navigate(`/jobs?category=${label}`)}
              className="card hover:shadow-md hover:border-blue-200 transition-all duration-200 text-center cursor-pointer group"
            >
              <div className="text-3xl mb-2">{icon}</div>
              <div className="font-medium text-gray-800 group-hover:text-blue-600 transition-colors text-sm">{label}</div>
              <div className="text-xs text-gray-400 mt-1">{count} jobs</div>
            </button>
          ))}
        </div>
      </section>

      {/* Featured Jobs */}
      <section className="py-12 px-4 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-3xl font-bold text-gray-900">Featured Jobs</h2>
              <p className="text-gray-500 mt-1">Hand-picked opportunities from top companies</p>
            </div>
            <button onClick={() => navigate('/jobs')} className="hidden sm:flex items-center gap-1 text-blue-600 hover:text-blue-700 font-medium text-sm">
              View all <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {loading ? (
            <Spinner />
          ) : featuredJobs.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {featuredJobs.map((job) => <JobCard key={job._id} job={job} />)}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <Briefcase className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No featured jobs yet. Check back soon!</p>
            </div>
          )}

          <div className="text-center mt-8 sm:hidden">
            <button onClick={() => navigate('/jobs')} className="btn-primary">View All Jobs</button>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 bg-blue-600 text-white text-center">
        <div className="max-w-2xl mx-auto">
          <h2 className="text-3xl font-bold mb-4">Are You an Employer?</h2>
          <p className="text-blue-100 mb-6">Post a job and reach thousands of qualified candidates today.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button onClick={() => navigate('/register')} className="bg-white text-blue-600 font-semibold py-3 px-6 rounded-lg hover:bg-blue-50 transition-colors">
              Post a Job — It's Free
            </button>
            <button onClick={() => navigate('/jobs')} className="border border-white text-white font-semibold py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors">
              Browse Candidates
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
