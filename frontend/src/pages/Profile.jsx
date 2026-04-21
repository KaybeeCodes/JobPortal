import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { User, Building2, MapPin, Phone, FileText, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    location: user?.location || '',
    bio: user?.bio || '',
    avatar: user?.avatar || '',
    skills: (user?.skills || []).join(', '),
    resume: user?.resume || '',
    company: {
      name: user?.company?.name || '',
      website: user?.company?.website || '',
      description: user?.company?.description || '',
      industry: user?.company?.industry || '',
      size: user?.company?.size || '',
    },
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  const handleCompanyChange = (e) => setForm({ ...form, company: { ...form.company, [e.target.name]: e.target.value } });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
    };
    await updateUser(payload);
    setSaving(false);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
        <p className="text-gray-500 text-sm mt-1">Update your personal information</p>
      </div>

      {/* Avatar section */}
      <div className="card mb-6 flex items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden flex-shrink-0">
          {form.avatar ? (
            <img src={form.avatar} alt={form.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-2xl font-bold text-blue-600">{user?.name?.charAt(0)?.toUpperCase()}</span>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900">{user?.name}</p>
          <p className="text-sm text-gray-500">{user?.email}</p>
          <span className="badge bg-blue-100 text-blue-700 mt-1 capitalize">{user?.role}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Basic Info */}
        <div className="card">
          <h2 className="font-semibold mb-4 flex items-center gap-2"><User className="w-4 h-4 text-blue-500" /> Basic Information</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium mb-1">Full Name</label>
              <input name="name" value={form.name} onChange={handleChange} className="input-field" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input-field" placeholder="+1 (555) 000-0000" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Location</label>
              <input name="location" value={form.location} onChange={handleChange} className="input-field" placeholder="New York, NY" />
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Avatar URL</label>
              <input name="avatar" value={form.avatar} onChange={handleChange} className="input-field" placeholder="https://..." />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium mb-1">Bio</label>
              <textarea name="bio" value={form.bio} onChange={handleChange} rows={3} className="input-field resize-none" placeholder="Tell employers about yourself..." />
            </div>
          </div>
        </div>

        {/* Job seeker specific */}
        {user?.role === 'jobseeker' && (
          <div className="card">
            <h2 className="font-semibold mb-4 flex items-center gap-2"><Briefcase className="w-4 h-4 text-blue-500" /> Professional Info</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1">Skills (comma separated)</label>
                <input name="skills" value={form.skills} onChange={handleChange} className="input-field" placeholder="React, TypeScript, Node.js" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Resume URL</label>
                <input name="resume" value={form.resume} onChange={handleChange} className="input-field" placeholder="https://drive.google.com/..." />
              </div>
            </div>
          </div>
        )}

        {/* Employer specific */}
        {user?.role === 'employer' && (
          <div className="card">
            <h2 className="font-semibold mb-4 flex items-center gap-2"><Building2 className="w-4 h-4 text-blue-500" /> Company Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1">Company Name</label>
                <input name="name" value={form.company.name} onChange={handleCompanyChange} className="input-field" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Website</label>
                <input name="website" value={form.company.website} onChange={handleCompanyChange} className="input-field" placeholder="https://yourcompany.com" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Industry</label>
                <input name="industry" value={form.company.industry} onChange={handleCompanyChange} className="input-field" placeholder="Technology" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1">Company Size</label>
                <select name="size" value={form.company.size} onChange={handleCompanyChange} className="input-field">
                  <option value="">Select size</option>
                  {['1-10', '11-50', '51-200', '201-500', '501-1000', '1000+'].map((s) => (
                    <option key={s} value={s}>{s} employees</option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1">Company Description</label>
                <textarea name="description" value={form.company.description} onChange={handleCompanyChange} rows={3} className="input-field resize-none" />
              </div>
            </div>
          </div>
        )}

        <button type="submit" disabled={saving} className="btn-primary w-full py-2.5">
          {saving ? 'Saving...' : 'Save Changes'}
        </button>
      </form>
    </div>
  );
}
