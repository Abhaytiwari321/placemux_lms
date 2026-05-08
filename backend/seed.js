require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Batch = require('./models/Batch');
const Course = require('./models/Course');
const bcrypt = require('bcryptjs');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for advanced seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Batch.deleteMany({});
    await Course.deleteMany({});
    console.log('Cleared existing users, batches, and courses.');

    // 0. Create Courses
    const courseData = [
      { name: 'AI/ML', code: 'AIML' },
      { name: 'Data Analytics', code: 'DA' },
      { name: 'MERN', code: 'MERN' },
      { name: 'Android/IOS', code: 'ANIOS' }
    ];
    await Course.insertMany(courseData);
    console.log(`Seeded ${courseData.length} courses.`);

    // 1. Create Batch CTC01 with all courses
    const courseCodes = courseData.map(c => c.code);
    const batch = await new Batch({ 
      name: 'CTC01', 
      description: 'Training Batch CTC01',
      courses: courseCodes 
    }).save();
    console.log('Seeded batch CTC01 with courses:', courseCodes.join(', '));

    // Create hashed password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('password123', salt);

    const users = [];

    // 2. Create 1 Admin
    users.push({
      name: 'Admin User',
      email: 'admin@placemux.com',
      password: hashedPassword,
      role: 'admin',
      isActive: true,
    });

    // 3. Create 1 Instructor
    users.push({
      name: 'Instructor One',
      email: 'instructor@placemux.com',
      password: hashedPassword,
      role: 'instructor',
      code: 'INS_001',
      isActive: true,
      permissions: {
        publishAssignments: true,
        publishLectures: true,
        publishResources: true,
        viewStudents: true,
      }
    });

    // 4. Create 1 Student for CTC01 batch (assigned to MERN course)
    users.push({
      name: 'Student One',
      email: 'student@placemux.com',
      password: hashedPassword,
      role: 'student',
      code: 'CTC01_001',
      batch: 'CTC01',
      course: 'MERN',
      isActive: true,
    });

    await User.insertMany(users);
    console.log(`Database seeded successfully with ${users.length} users!`);
    
    console.log('\n--- Credentials for Testing ---');
    console.log('Password for all accounts: password123');
    users.forEach(u => {
      console.log(`Role: ${u.role} | Email: ${u.email}${u.course ? ` | Course: ${u.course}` : ''}`);
    });
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
