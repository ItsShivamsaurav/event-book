import 'dotenv/config';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';
import { Sequelize, QueryTypes, type Transaction } from 'sequelize';

const packageDir = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  '../../..',
);
const envPath = path.resolve(packageDir, '../../.env');
await import('dotenv').then(({ default: dotenv }) =>
  dotenv.config({ path: envPath }),
);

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

const users = [
  { name: 'EventBook Admin', email: 'admin@eventbook.dev', role: 'ADMIN' },
  { name: 'Shivam Kumar', email: 'shivam@example.com', role: 'USER' },
  // { name: 'Rahul Sharma', email: 'rahul@example.com', role: 'USER' },
  // { name: 'Priya Verma', email: 'priya@example.com', role: 'USER' },
  // { name: 'Ankit Singh', email: 'ankit@example.com', role: 'USER' },
  // { name: 'Neha Gupta', email: 'neha@example.com', role: 'USER' },
];

async function getUserId(
  email: string,
  transaction?: Transaction,
): Promise<string> {
  const rows = await sequelize.query<{ id: string }>(
    'SELECT "id" FROM "users" WHERE "email" = :email',
    { replacements: { email }, type: QueryTypes.SELECT, transaction },
  );
  if (!rows[0]) throw new Error(`Missing seeded user: ${email}`);
  return rows[0].id;
}

export async function seedRun() {
  const transaction = await sequelize.transaction();
  try {
    const passwordHash = await bcrypt.hash('EventBook@123', 12);
    for (const user of users) {
      const existing = await sequelize.query<{ id: string }>(
        'SELECT "id" FROM "users" WHERE "email" = :email',
        {
          replacements: { email: user.email },
          type: QueryTypes.SELECT,
          transaction,
        },
      );
      if (!existing[0]) {
        await sequelize.query(
          'INSERT INTO "users" ("id", "name", "email", "password", "role", "is_active", "created_at", "updated_at") VALUES (:id, :name, :email, :password, :role, true, NOW(), NOW())',
          {
            replacements: {
              id: randomUUID(),
              name: user.name,
              email: user.email,
              password: passwordHash,
              role: user.role,
            },
            transaction,
          },
        );
      }
    }

    const adminId = await getUserId('admin@eventbook.dev', transaction);
    const eventData = [
      [
        'EB-TECH-001',
        'Tech Summit 2027',
        'Technology',
        'Bangalore International Centre',
        49,
        300,
      ],
      // [
      //   'EB-TECH-002',
      //   'AI and Machine Learning Conference',
      //   'Technology',
      //   'Hyderabad Convention Centre',
      //   79,
      //   220,
      // ],
      // [
      //   'EB-BUS-001',
      //   'Startup Founders Meetup',
      //   'Business',
      //   'Delhi Startup Hub',
      //   29,
      //   180,
      // ],
      [
        'EB-MUSIC-001',
        'Live Music Festival',
        'Music',
        'Phoenix Arena',
        39,
        500,
      ],
      [
        'EB-SPORT-001',
        'Sports and Fitness Expo',
        'Sports',
        'Jawaharlal Nehru Stadium',
        25,
        420,
      ],
      [
        'EB-EDU-001',
        'National Coding Championship',
        'Education',
        'Pune Tech Campus',
        15,
        350,
      ],
      // [
      //   'EB-EDU-002',
      //   'Web Development Bootcamp',
      //   'Education',
      //   'Chennai Learning Centre',
      //   45,
      //   160,
      // ],
      [
        'EB-BUS-002',
        'Entrepreneurship Conclave',
        'Business',
        'Mumbai Business District',
        55,
        240,
      ],
      [
        'EB-ENT-001',
        'Photography Exhibition',
        'Entertainment',
        'Jaipur Art Gallery',
        20,
        200,
      ],
      // [
      //   'EB-TECH-003',
      //   'Digital Innovation Workshop',
      //   'Technology',
      //   'Gurugram Innovation Park',
      //   35,
      //   140,
      // ],
      // [
      //   'EB-TECH-004',
      //   'Cloud Computing Conference',
      //   'Technology',
      //   'Noida Tech Park',
      //   65,
      //   260,
      // ],
      // [
      //   'EB-ENT-002',
      //   'University Cultural Fest',
      //   'Entertainment',
      //   'University Green',
      //   18,
      //   600,
      // ],
    ] as const;

    for (let index = 0; index < eventData.length; index += 1) {
      const [code, name, category, venue, price, seats] = eventData[index];
      const eventDate = new Date();
      eventDate.setUTCMonth(eventDate.getUTCMonth() + 1 + (index % 5));
      eventDate.setUTCDate(8 + (index % 18));
      const existing = await sequelize.query<{ id: string }>(
        'SELECT "id" FROM "events" WHERE "event_code" = :code',
        { replacements: { code }, type: QueryTypes.SELECT, transaction },
      );
      if (!existing[0]) {
        await sequelize.query(
          'INSERT INTO "events" ("id", "event_code", "name", "description", "venue", "category", "event_date", "ticket_price", "total_seats", "available_seats", "created_by", "created_at", "updated_at") VALUES (:id, :code, :name, :description, :venue, :category, :eventDate, :price, :seats, :seats, :adminId, NOW(), NOW())',
          {
            replacements: {
              id: randomUUID(),
              code,
              name,
              description: `${name} brings creators, professionals, and curious audiences together for a high-quality live experience.`,
              venue,
              category,
              eventDate,
              price,
              seats,
              adminId,
            },
            transaction,
          },
        );
      }
    }

    const seededUsers: string[] = [];
    for (const user of users.slice(1)) {
      seededUsers.push(await getUserId(user.email, transaction));
    }
    const eventRows = await sequelize.query<{
      id: string;
      ticket_price: string;
    }>(
      'SELECT "id", "ticket_price" FROM "events" WHERE "event_code" LIKE \'EB-%\' ORDER BY "event_code" ASC',
      { type: QueryTypes.SELECT, transaction },
    );

    for (let index = 0; index < 10; index += 1) {
      const bookingCode = `EB-BK-${String(index + 1).padStart(3, '0')}`;
      const existing = await sequelize.query<{ id: string }>(
        'SELECT "id" FROM "bookings" WHERE "booking_code" = :code',
        {
          replacements: { code: bookingCode },
          type: QueryTypes.SELECT,
          transaction,
        },
      );
      if (existing[0]) continue;
      const event = eventRows[index % eventRows.length];
      const quantity = (index % 4) + 1;
      const cancelled = index >= 7;
      const price = Number(event.ticket_price);
      await sequelize.query(
        'INSERT INTO "bookings" ("id", "booking_code", "user_id", "event_id", "quantity", "ticket_price", "total_amount", "status", "booked_at", "cancelled_at", "created_at", "updated_at") VALUES (:id, :code, :userId, :eventId, :quantity, :price, :amount, :status, NOW(), :cancelledAt, NOW(), NOW())',
        {
          replacements: {
            id: randomUUID(),
            code: bookingCode,
            userId: seededUsers[index % seededUsers.length],
            eventId: event.id,
            quantity,
            price: price.toFixed(2),
            amount: (quantity * price).toFixed(2),
            status: cancelled ? 'CANCELLED' : 'CONFIRMED',
            cancelledAt: cancelled ? new Date() : null,
          },
          transaction,
        },
      );
    }

    await sequelize.query(
      `
      UPDATE "events" e
      SET "available_seats" = e."total_seats" - COALESCE((
        SELECT SUM(b."quantity") FROM "bookings" b
        WHERE b."event_id" = e."id" AND b."status" = 'CONFIRMED'
      ), 0)
      WHERE e."event_code" LIKE 'EB-%'
    `,
      { transaction },
    );

    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}

export async function seedUndo() {
  const transaction = await sequelize.transaction();
  try {
    await sequelize.query(
      'DELETE FROM "bookings" WHERE "booking_code" LIKE \'EB-BK-%\'',
      { transaction },
    );
    await sequelize.query(
      'DELETE FROM "events" WHERE "event_code" LIKE \'EB-%\'',
      { transaction },
    );
    await sequelize.query('DELETE FROM "users" WHERE "email" IN (:emails)', {
      replacements: { emails: users.map((user) => user.email) },
      transaction,
    });
    await transaction.commit();
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
}
