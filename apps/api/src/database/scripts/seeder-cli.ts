import { seedRun, seedUndo, sequelize } from './seeder.js';

const command = process.argv[2] ?? 'run';

try {
  await sequelize.authenticate();
  if (command === 'undo') await seedUndo();
  else await seedRun();
  console.log(`Seeder command '${command}' completed.`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
