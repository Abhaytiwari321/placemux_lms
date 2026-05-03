const mongoose = require('mongoose');
const User = require('./models/User');
require('dotenv').config();

const hashExistingPasswords = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    const users = await User.find({});
    console.log(`Found ${users.length} users`);

    for (let user of users) {
      // Check if password is already hashed (bcrypt hashes start with $2a$ or $2b$)
      if (!user.password.startsWith('$2a$') && !user.password.startsWith('$2b$')) {
        console.log(`Hashing password for user: ${user.email}`);
        // Trigger the pre-save hook by setting the password again
        user.password = user.password;
        await user.save();
      } else {
        console.log(`Password for ${user.email} is already hashed`);
      }
    }

    console.log('Finished hashing passwords');
    process.exit(0);
  } catch (err) {
    console.error('Error hashing passwords:', err);
    process.exit(1);
  }
};

hashExistingPasswords();
