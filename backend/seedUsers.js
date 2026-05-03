const mongoose = require('mongoose');
const User = require('./models/User');
const Sequence = require('./models/Sequence');
require('dotenv').config();

// Helper to get next code (re-implemented here for standalone script)
async function getNextCode(prefix) {
  const sequence = await Sequence.findOneAndUpdate(
    { id: prefix },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );
  return `${prefix}_${sequence.seq.toString().padStart(3, '0')}`;
}

const seedNewUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const password = 'Placemux@123';

    const usersToCreate = [
      {
        name: 'Abhay Tiwari',
        email: 'abhay@placemux.com',
        password: password,
        role: 'admin',
        phone: '+91 98765 43210',
        address: 'Delhi, India'
      },
      {
        name: 'Rishabh Sharma',
        email: 'rishabh.instructor@placemux.com',
        password: password,
        role: 'instructor',
        phone: '+91 88888 77777',
        address: 'Noida, UP'
      },
      {
        name: 'Rahul Kumar',
        email: 'rahul@placemux.com',
        password: password,
        role: 'student',
        batch: 'CTC01',
        phone: '+91 99999 00000',
        address: 'Gurgaon, Haryana'
      }
    ];

    for (const userData of usersToCreate) {
      // Check if exists
      const existing = await User.findOne({ email: userData.email });
      if (existing) {
        console.log(`User ${userData.email} already exists, skipping...`);
        continue;
      }

      let code = '';
      if (userData.role === 'student') {
        code = await getNextCode(userData.batch);
      } else if (userData.role === 'instructor') {
        code = await getNextCode('INS');
      }

      const user = new User({
        ...userData,
        code,
        isActive: true,
        permissions: {
          publishAssignments: true,
          publishLectures: true,
          publishResources: true,
          viewStudents: true
        }
      });

      await user.save();
      console.log(`Created ${userData.role}: ${userData.email} (Code: ${code})`);
    }

    console.log('Seeding completed successfully');
    process.exit(0);
  } catch (err) {
    console.error('Error seeding users:', err);
    process.exit(1);
  }
};

seedNewUsers();
