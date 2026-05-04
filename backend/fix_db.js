require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Batch = require('./models/Batch');
const Course = require('./models/Course');
const bcrypt = require('bcryptjs');

const run = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to DB');

    // Delete students without course
    const delResult = await User.deleteMany({ role: 'student', $or: [{ course: { $exists: false } }, { course: null }] });
    console.log(`Deleted ${delResult.deletedCount} students without course field.`);

    const batches = await Batch.find({});
    const courses = await Course.find({});

    if (batches.length === 0 || courses.length === 0) {
      console.log("No batches or courses found. Please run seed.js first.");
      process.exit(1);
    }

    let createdCount = 0;
    const usersToCreate = [];

    // Delete existing users that start with test_student to recreate them cleanly
    await User.deleteMany({ email: { $regex: '^test_student' } });

    // Create one student for each batch
    for (let i = 0; i < batches.length; i++) {
      const batch = batches[i];
      const course = courses[i % courses.length]; // cycle through courses

      const email = `test_student_${batch.name.toLowerCase()}@placemux.com`;
      
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password123', salt);
      
      const newStudent = {
        name: `Test Student (${batch.name})`,
        email: email,
        password: hashedPassword,
        role: 'student',
        code: `${batch.name}_001`,
        batch: batch.name,
        course: course.code,
        isActive: true,
      };

      usersToCreate.push(newStudent);
    }

    await User.insertMany(usersToCreate);
    console.log(`Successfully created ${usersToCreate.length} test students (1 per batch)`);
    
    usersToCreate.forEach(u => {
      console.log(`Email: ${u.email} | Password: password123 | Batch: ${u.batch} | Course: ${u.course}`);
    });

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};
run();
