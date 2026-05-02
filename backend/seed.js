require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Batch = require('./models/Batch');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for advanced seeding...');

    // Clear existing data
    await User.deleteMany({});
    await Batch.deleteMany({});
    console.log('Cleared existing users and batches.');

    // 1. Create Batches (CTC01 to CTC06)
    const batches = ['CTC01', 'CTC02', 'CTC03', 'CTC04', 'CTC05', 'CTC06'];
    const createdBatches = [];
    
    for (const batchName of batches) {
      const b = await new Batch({ name: batchName, description: `Training Batch ${batchName}` }).save();
      createdBatches.push(b);
    }
    console.log(`Seeded ${createdBatches.length} batches.`);

    const users = [];

    // 2. Create 2 Admins
    for (let i = 1; i <= 2; i++) {
      users.push({
        name: `Admin ${i}`,
        email: `admin${i}@placemux.com`,
        password: 'password123',
        role: 'admin',
        isActive: true,
      });
    }

    // 3. Create 5 Instructors
    for (let i = 1; i <= 5; i++) {
      users.push({
        name: `Instructor ${i}`,
        email: `instructor${i}@placemux.com`,
        password: 'password123',
        role: 'instructor',
        code: `INS_00${i}`,
        isActive: true,
        permissions: {
          publishAssignments: true,
          publishLectures: true,
          publishResources: true,
          viewStudents: true,
        }
      });
    }

    // 4. Assign 6 Students to each batch
    batches.forEach((batch, bIndex) => {
      for (let sIndex = 1; sIndex <= 6; sIndex++) {
        const studentNum = (bIndex * 6) + sIndex;
        users.push({
          name: `Student ${studentNum} (${batch})`,
          email: `student${studentNum}@placemux.com`,
          password: 'password123',
          role: 'student',
          code: `${batch}_${String(sIndex).padStart(3, '0')}`,
          batch: batch,
          isActive: true,
        });
      }
    });

    await User.insertMany(users);
    console.log(`Database seeded successfully with ${users.length} users!`);
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
