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

    // 1. Create Batches (CTC01 to CTC06)
    const batches = ['CTC01', 'CTC02', 'CTC03', 'CTC04', 'CTC05', 'CTC06'];
    const createdBatches = [];
    
    for (const batchName of batches) {
      const b = await new Batch({ name: batchName, description: `Training Batch ${batchName}` }).save();
      createdBatches.push(b);
    }
    console.log(`Seeded ${createdBatches.length} batches.`);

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

    // 4. Create 4 Students for CTC01 batch, one for each course
    courseData.forEach((course, index) => {
      const studentNum = index + 1;
      users.push({
        name: `Student ${course.code}`,
        email: `student${studentNum}@placemux.com`,
        password: hashedPassword,
        role: 'student',
        code: `CTC01_00${studentNum}`,
        batch: 'CTC01',
        course: course.code,
        isActive: true,
      });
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
