const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    requirements: [{ type: String }],
    responsibilities: [{ type: String }],
    employer: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    company: {
      name: { type: String, required: true },
      logo: { type: String, default: '' },
      website: { type: String, default: '' },
    },
    location: { type: String, required: true },
    type: {
      type: String,
      enum: ['full-time', 'part-time', 'contract', 'internship', 'remote', 'hybrid'],
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Technology', 'Healthcare', 'Finance', 'Education', 'Marketing',
        'Design', 'Sales', 'Engineering', 'Legal', 'HR', 'Operations', 'Other',
      ],
    },
    salary: {
      min: { type: Number, default: 0 },
      max: { type: Number, default: 0 },
      currency: { type: String, default: 'USD' },
      period: { type: String, enum: ['hourly', 'monthly', 'yearly'], default: 'yearly' },
    },
    experience: {
      type: String,
      enum: ['entry', 'mid', 'senior', 'lead', 'manager'],
      required: true,
    },
    skills: [{ type: String }],
    deadline: { type: Date },
    status: { type: String, enum: ['active', 'closed', 'draft'], default: 'active' },
    applicants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    views: { type: Number, default: 0 },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

jobSchema.index({ title: 'text', description: 'text', 'company.name': 'text' });

module.exports = mongoose.model('Job', jobSchema);
