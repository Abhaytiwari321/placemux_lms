const mongoose = require('mongoose');
const Batch = require('./models/Batch');
require('dotenv').config();

async function fixBatches() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB");

    const batches = await Batch.find({});
    console.log(`Found ${batches.length} batches to check.`);

    for (const batch of batches) {
      let updated = false;
      if (!batch.courses) {
        batch.courses = [];
        updated = true;
      }
      
      // If the batch name is CTC01, maybe assign some default courses for testing?
      // No, let's just ensure it's an array for now as per "replace batch data from db they should have course array with cource code"
      // Wait, "replace batch data from db" might mean the user wants me to populate it with the codes we used before.
      if (batch.name === 'CTC01' && batch.courses.length === 0) {
        batch.courses = ['AIML', 'DA', 'MERN', 'ANIOS'];
        updated = true;
      }

      if (updated) {
        await batch.save();
        console.log(`Updated batch: ${batch.name}`);
      }
    }

    console.log("Batch data sync complete.");
    process.exit(0);
  } catch (err) {
    console.error("Error fixing batches:", err);
    process.exit(1);
  }
}

fixBatches();
