import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Sequelize } from 'sequelize';
import { Umzug, type MigrationMeta } from 'umzug';

const packageDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../..',
);
const envPath = path.resolve(packageDir, '../../.env');

try {
  await import('dotenv').then(({ default: dotenv }) =>
    dotenv.config({ path: envPath }),
  );
} catch {
  // Environment variables may already be supplied by the process.
}

export const sequelize = new Sequelize(
  process.env.DATABASE_NAME ?? 'eventbook',
  process.env.DATABASE_USER ?? 'postgres',
  process.env.DATABASE_PASSWORD ?? 'postgres',
  {
    host: process.env.DATABASE_HOST ?? 'localhost',
    port: Number(process.env.DATABASE_PORT ?? 5432),
    dialect: 'postgres',
    logging: false,
    dialectOptions:
      process.env.DATABASE_SSL === 'true'
        ? { ssl: { require: true, rejectUnauthorized: false } }
        : {},
  },
);

class SequelizeMetaStorage {
  async ensureTable() {
    await sequelize
      .getQueryInterface()
      .createTable('sequelize_meta', {
        name: { type: 'VARCHAR(255)', allowNull: false, primaryKey: true },
      })
      .catch(() => undefined);
  }

  async logMigration({ name }: MigrationMeta) {
    await this.ensureTable();
    await sequelize
      .getQueryInterface()
      .bulkInsert('sequelize_meta', [{ name }], {});
  }

  async unlogMigration({ name }: MigrationMeta) {
    await sequelize
      .getQueryInterface()
      .bulkDelete('sequelize_meta', { name }, {});
  }

  async executed() {
    await this.ensureTable();
    const [rows] = await sequelize.query(
      'SELECT "name" FROM "sequelize_meta" ORDER BY "name" ASC',
    );
    return (rows as Array<{ name: string }>).map((row) => row.name);
  }
}

export const migrator = new Umzug({
  migrations: {
    glob: ['src/database/migrations/*.ts', { cwd: packageDir }],
    resolve: ({ name, path: migrationPath, context }) => ({
      name,
      up: async () => {
        const migration = await import(migrationPath as string);
        await migration.up({ context });
      },
      down: async () => {
        const migration = await import(migrationPath as string);
        await migration.down({ context });
      },
    }),
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeMetaStorage(),
  logger: console,
});