const express = require('express');
const router = express.Router();
const Job = require('../models/Job');
const { protect, employer } = require('../middleware/auth');

// GET /api/jobs — public, with filters
router.get('/', async (req, res) => {
  try {
    const { keyword, location, type, category, experience, minSalary, maxSalary, page = 1, limit = 10 } = req.query;

    const query = { status: 'active' };
    if (keyword) query.$text = { $search: keyword };
    if (location) query.location = { $regex: location, $options: 'i' };
    if (type) query.type = type;
    if (category) query.category = category;
    if (experience) query.experience = experience;
    if (minSalary) query['salary.min'] = { $gte: Number(minSalary) };
    if (maxSalary) query['salary.max'] = { $lte: Number(maxSalary) };

    const skip = (Number(page) - 1) * Number(limit);
    const total = await Job.countDocuments(query);
    const jobs = await Job.find(query)
      .populate('employer', 'name avatar company')
      .sort({ featured: -1, createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    res.json({ jobs, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/jobs/featured
router.get('/featured', async (req, res) => {
  try {
    const jobs = await Job.find({ status: 'active', featured: true })
      .populate('employer', 'name avatar company')
      .sort({ createdAt: -1 })
      .limit(6);
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/jobs/employer — employer's own jobs
router.get('/employer', protect, employer, async (req, res) => {
  try {
    const jobs = await Job.find({ employer: req.user._id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/jobs/:id
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate('employer', 'name avatar company email phone');
    if (!job) return res.status(404).json({ message: 'Job not found' });
    job.views += 1;
    await job.save();
    res.json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// POST /api/jobs
router.post('/', protect, employer, async (req, res) => {
  try {
    const { title, description, requirements, responsibilities, location, type, category, salary, experience, skills, deadline, featured } = req.body;
    const job = await Job.create({
      title, description, requirements, responsibilities, location, type, category,
      salary, experience, skills, deadline, featured,
      employer: req.user._id,
      company: {
        name: req.user.company?.name || req.user.name,
        logo: req.user.company?.logo || '',
        website: req.user.company?.website || '',
      },
    });
    res.status(201).json(job);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PUT /api/jobs/:id
router.put('/:id', protect, employer, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const fields = ['title', 'description', 'requirements', 'responsibilities', 'location', 'type', 'category', 'salary', 'experience', 'skills', 'deadline', 'status', 'featured'];
    fields.forEach((f) => { if (req.body[f] !== undefined) job[f] = req.body[f]; });

    const updated = await job.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// DELETE /api/jobs/:id
router.delete('/:id', protect, employer, async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    if (job.employer.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Not authorized' });
    }
    await job.deleteOne();
    res.json({ message: 'Job removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
