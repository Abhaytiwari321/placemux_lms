require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for seeding...');

    // Clear existing users to prevent duplicates during testing
    await User.deleteMany({});

    const users = [
      {
        name: 'Admin User',
        email: 'admin@placemux.com',
        password: 'password123',
        role: 'admin',
        isActive: true,
      },
      {
        name: 'Jane Instructor',
        email: 'instructor@placemux.com',
        password: 'password123',
        role: 'instructor',
        code: 'INS_001',
        isActive: true,
        permissions: {
          publishAssignments: true,
          publishLectures: true,
          publishResources: true,
          viewStudents: true,
        }
      },
      {
        name: 'John Student',
        email: 'student@placemux.com',
        password: 'password123',
        role: 'student',
        code: 'CTC01_019',
        batch: 'CTC01',
        isActive: true,
      },
      {
        name: 'Inactive Student',
        email: 'inactive@placemux.com',
        password: 'password123',
        role: 'student',
        code: 'CTC01_020',
        batch: 'CTC01',
        isActive: false,
      }
    ];

    await User.insertMany(users);
    console.log('Database seeded successfully with users!');
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
};

seedDatabase();
