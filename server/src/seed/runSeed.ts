import { connectDatabase, disconnectDatabase } from '../config/db.ts';
import { seedDatabase } from './seedData.ts';

async function run() {
  const shouldReset = process.argv.includes('--reset');
  await connectDatabase();
  const result = await seedDatabase({ reset: shouldReset });
  console.log(
    result.seeded
      ? 'Database seeded successfully with demonstration data.'
      : 'Database already contains records. Pass --reset to wipe and reseed.'
  );
  await disconnectDatabase();
}

run().catch((err) => {
  console.error('Seed script failed:', err);
  process.exit(1);
});
