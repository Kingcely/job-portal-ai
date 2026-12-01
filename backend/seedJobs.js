import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Job from './models/Job.js';
import User from './models/User.js';

dotenv.config();

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI || 'mongodb://localhost:27017/job-portal');

    let recruiter = await User.findOne({ role: 'recruiter' });
    if (!recruiter) {
      recruiter = await User.findOne();
    }

    if (!recruiter) {
      console.error('No users found in database. Please register a user first.');
      process.exit(1);
    }

    const sampleJobs = [
      {
        title: 'Full Stack MERN Developer',
        companyName: 'TechSphere Labs',
        company: 'TechSphere Labs',
        description: 'Looking for a developer skilled in React, Node.js, Express, and MongoDB to build scalable cloud dashboards.',
        location: 'Remote',
        type: 'Full-time',
        salary: 85000,
        requiredSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'JavaScript'],
        minExperience: 1,
        status: 'active',
        postedBy: recruiter._id,
        recruiter: recruiter._id
      },
      {
        title: 'Backend API Engineer',
        companyName: 'Nexus Cloud Systems',
        company: 'Nexus Cloud Systems',
        description: 'Design and deploy robust REST APIs using Express and Node.js with database optimization.',
        location: 'Bangalore, India',
        type: 'Full-time',
        salary: 75000,
        requiredSkills: ['Node.js', 'Express', 'MongoDB', 'Python'],
        minExperience: 1,
        status: 'active',
        postedBy: recruiter._id,
        recruiter: recruiter._id
      },
      {
        title: 'Frontend React Specialist',
        companyName: 'InnoByte Software',
        company: 'InnoByte Software',
        description: 'Build responsive, fast web interfaces using React and modern CSS styling architectures.',
        location: 'Remote',
        type: 'Full-time',
        salary: 70000,
        requiredSkills: ['React', 'JavaScript'],
        minExperience: 0,
        status: 'active',
        postedBy: recruiter._id,
        recruiter: recruiter._id
      }
    ];

    await Job.insertMany(sampleJobs);
    console.log('Sample jobs successfully seeded!');
    process.exit(0);
  } catch (err) {
    console.error('Validation error details:', err.errors || err);
    process.exit(1);
  }
};

seedDB();