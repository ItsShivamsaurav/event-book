import { migrator, sequelize } from './migrator.js';

const command = process.argv[2] ?? 'run';

try {
  await sequelize.authenticate();
  if (command === 'undo') await migrator.down();
  else if (command === 'undo-all') await migrator.down({ to: 0 });
  else await migrator.up();
  console.log(`Migration command '${command}' completed.`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await sequelize.close();
}
