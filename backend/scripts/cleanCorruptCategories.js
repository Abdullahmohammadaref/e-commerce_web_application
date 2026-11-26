import 'dotenv/config';
import mongoose from 'mongoose';
import Category from '../models/category.model.js';

const MONGODB_URI =
  process.env.MONGODB_CONNECTION_STRING ||
  'mongodb://localhost:27017/ecommerce_karizma';

async function run() {
  await mongoose.connect(MONGODB_URI);
  const categories = await Category.find({});
  let deleted = 0;
  for (const c of categories) {
    if (!c.name || !c.name.ar || !c.name.en) {
      console.log('Deleting corrupt category:', c._id, c.name);
      await Category.deleteOne({ _id: c._id });
      deleted++;
    }
  }
  console.log(`Deleted ${deleted} corrupt categories.`);
  await mongoose.disconnect();
}

run().catch(console.error);
