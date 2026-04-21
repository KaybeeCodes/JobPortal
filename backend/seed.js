const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');
dotenv.config();

const User = require('./models/User');
const Job = require('./models/Job');
const Application = require('./models/Application');

const seed = async () => {
  await mongoose.connect(process.env.MONGO_URI);
  console.log('Connected to MongoDB');

  await User.deleteMany({});
  await Job.deleteMany({});
  await Application.deleteMany({});

  const hashedPwd = await bcrypt.hash('password123', 10);

  const employer = await User.create({
    name: 'TechCorp Inc.',
    email: 'employer@demo.com',
    password: hashedPwd,
    role: 'employer',
    company: {
      name: 'TechCorp Inc.',
      website: 'https://techcorp.example.com',
      description: 'A leading tech company building innovative solutions.',
      industry: 'Technology',
      size: '201-500',
    },
  });

  const employer2 = await User.create({
    name: 'HealthFirst',
    email: 'health@demo.com',
    password: hashedPwd,
    role: 'employer',
    company: {
      name: 'HealthFirst',
      website: 'https://healthfirst.example.com',
      description: 'Healthcare technology company improving patient outcomes.',
      industry: 'Healthcare',
      size: '51-200',
    },
  });

  const seeker = await User.create({
    name: 'Jane Smith',
    email: 'seeker@demo.com',
    password: hashedPwd,
    role: 'jobseeker',
    bio: 'Passionate software developer with 5 years of experience.',
    skills: ['React', 'Node.js', 'TypeScript', 'MongoDB'],
    location: 'New York, NY',
  });

  const jobs = await Job.insertMany([
    {
      title: 'Senior React Developer',
      description: 'We are looking for a skilled Senior React Developer to join our growing team. You will work on building scalable web applications using React, TypeScript, and modern tooling.',
      requirements: ['5+ years of React experience', 'Strong TypeScript skills', 'Experience with Redux or Zustand', 'REST API integration experience'],
      responsibilities: ['Lead frontend development', 'Mentor junior developers', 'Collaborate with design and backend teams', 'Code review and architecture decisions'],
      employer: employer._id,
      company: { name: 'TechCorp Inc.', website: 'https://techcorp.example.com' },
      location: 'New York, NY',
      type: 'full-time',
      category: 'Technology',
      salary: { min: 120000, max: 160000, currency: 'USD', period: 'yearly' },
      experience: 'senior',
      skills: ['React', 'TypeScript', 'Redux', 'Node.js'],
      featured: true,
      status: 'active',
    },
    {
      title: 'Full Stack Engineer',
      description: 'Join our team as a Full Stack Engineer and help us build cutting-edge web applications. You will work on both frontend and backend systems.',
      requirements: ['3+ years of full-stack experience', 'Proficiency in React and Node.js', 'MongoDB or PostgreSQL experience'],
      responsibilities: ['Build and maintain RESTful APIs', 'Develop responsive UI components', 'Optimize application performance'],
      employer: employer._id,
      company: { name: 'TechCorp Inc.', website: 'https://techcorp.example.com' },
      location: 'Remote',
      type: 'remote',
      category: 'Technology',
      salary: { min: 90000, max: 130000, currency: 'USD', period: 'yearly' },
      experience: 'mid',
      skills: ['React', 'Node.js', 'MongoDB', 'Express'],
      featured: true,
      status: 'active',
    },
    {
      title: 'UX/UI Designer',
      description: 'We are seeking a creative UX/UI Designer to create amazing user experiences. You will work closely with product and engineering teams.',
      requirements: ['3+ years of UI/UX design experience', 'Proficiency in Figma', 'Strong portfolio of web/mobile designs'],
      responsibilities: ['Create wireframes and prototypes', 'Conduct user research', 'Collaborate with developers on implementation'],
      employer: employer._id,
      company: { name: 'TechCorp Inc.' },
      location: 'San Francisco, CA',
      type: 'full-time',
      category: 'Design',
      salary: { min: 85000, max: 110000, currency: 'USD', period: 'yearly' },
      experience: 'mid',
      skills: ['Figma', 'Sketch', 'Adobe XD', 'Prototyping'],
      featured: false,
      status: 'active',
    },
    {
      title: 'Healthcare Data Analyst',
      description: 'HealthFirst is looking for a data analyst to help interpret complex healthcare data and generate insights that drive patient care decisions.',
      requirements: ['2+ years of data analysis experience', 'Proficiency in SQL and Python', 'Healthcare domain knowledge preferred'],
      responsibilities: ['Analyze patient data trends', 'Build dashboards and reports', 'Collaborate with clinical teams'],
      employer: employer2._id,
      company: { name: 'HealthFirst' },
      location: 'Chicago, IL',
      type: 'full-time',
      category: 'Healthcare',
      salary: { min: 70000, max: 95000, currency: 'USD', period: 'yearly' },
      experience: 'mid',
      skills: ['Python', 'SQL', 'Tableau', 'Excel'],
      featured: true,
      status: 'active',
    },
    {
      title: 'Frontend Developer Intern',
      description: 'Great opportunity for students or recent graduates to gain hands-on experience building web applications with a modern tech stack.',
      requirements: ['Basic knowledge of HTML, CSS, JavaScript', 'Familiarity with React is a plus', 'Eagerness to learn'],
      responsibilities: ['Build UI components', 'Fix bugs and improve performance', 'Write unit tests'],
      employer: employer._id,
      company: { name: 'TechCorp Inc.' },
      location: 'New York, NY',
      type: 'internship',
      category: 'Technology',
      salary: { min: 25000, max: 35000, currency: 'USD', period: 'yearly' },
      experience: 'entry',
      skills: ['HTML', 'CSS', 'JavaScript', 'React'],
      featured: false,
      status: 'active',
    },
    {
      title: 'Product Manager',
      description: 'We are hiring a Product Manager to define product strategy and work with cross-functional teams to deliver great products.',
      requirements: ['3+ years of product management experience', 'Experience with agile methodologies', 'Strong analytical skills'],
      responsibilities: ['Define product roadmap', 'Gather and prioritize requirements', 'Work with engineering and design'],
      employer: employer2._id,
      company: { name: 'HealthFirst' },
      location: 'Remote',
      type: 'hybrid',
      category: 'Operations',
      salary: { min: 100000, max: 140000, currency: 'USD', period: 'yearly' },
      experience: 'senior',
      skills: ['Product Strategy', 'Agile', 'JIRA', 'Analytics'],
      featured: true,
      status: 'active',
    },
  ]);

  console.log(`✅ Seeded ${jobs.length} jobs, 3 users`);
  console.log('\n Demo Credentials:');
  console.log('  Job Seeker: seeker@demo.com / password123');
  console.log('  Employer:   employer@demo.com / password123');
  console.log('  Employer 2: health@demo.com / password123');
  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
