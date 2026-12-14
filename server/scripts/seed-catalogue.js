/**
 * npm run seed:catalogue — upserts the companies and openings only (no user data is touched).
 * Also gives the demo account a career profile so match scores work out of the box.
 */
import 'dotenv/config';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { seedCatalogue } from '../src/data/seedCatalogue.js';
import { User } from '../src/models/User.js';

await connectDB(process.env.MONGODB_URI);
const result = await seedCatalogue();
const demo = await User.updateOne(
  { email: 'demo@placementpal.dev', 'skills.0': { $exists: false } },
  { $set: { branch: 'CSE', cgpa: 8.4, skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Python', 'SQL', 'Data Structures', 'Git'] } }
);
console.log(`🏢 ${result.companies} companies, ${result.openings} openings${demo.modifiedCount ? ' · demo profile updated' : ''}`);
await disconnectDB();
