import { DataTypes, QueryInterface } from 'sequelize';

export async function up({
  context: queryInterface,
}: {
  context: QueryInterface;
}) {
  await queryInterface.createTable('bookings', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
    booking_code: {
      type: DataTypes.STRING(50),
      allowNull: false,
      unique: true,
    },
    user_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    event_id: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'events', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    ticket_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    total_amount: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    status: {
      type: DataTypes.ENUM('CONFIRMED', 'CANCELLED'),
      allowNull: false,
      defaultValue: 'CONFIRMED',
    },
    booked_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    cancelled_at: { type: DataTypes.DATE, allowNull: true },
    created_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
    updated_at: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  });
  await queryInterface.addIndex('bookings', ['booking_code'], {
    name: 'bookings_booking_code_idx',
    unique: true,
  });
  await queryInterface.addIndex('bookings', ['user_id'], {
    name: 'bookings_user_id_idx',
  });
  await queryInterface.addIndex('bookings', ['event_id'], {
    name: 'bookings_event_id_idx',
  });
  await queryInterface.addIndex('bookings', ['status'], {
    name: 'bookings_status_idx',
  });
  await queryInterface.sequelize.query(
    'ALTER TABLE "bookings" ADD CONSTRAINT "bookings_quantity_positive" CHECK ("quantity" > 0)',
  );
  await queryInterface.sequelize.query(
    'ALTER TABLE "bookings" ADD CONSTRAINT "bookings_ticket_price_non_negative" CHECK ("ticket_price" >= 0)',
  );
  await queryInterface.sequelize.query(
    'ALTER TABLE "bookings" ADD CONSTRAINT "bookings_total_amount_non_negative" CHECK ("total_amount" >= 0)',
  );
  await queryInterface.sequelize.query(
    'ALTER TABLE "bookings" ADD CONSTRAINT "bookings_cancelled_at_consistent" CHECK (("status" = \'CANCELLED\' AND "cancelled_at" IS NOT NULL) OR ("status" = \'CONFIRMED\' AND "cancelled_at" IS NULL))',
  );
}

export async function down({
  context: queryInterface,
}: {
  context: QueryInterface;
}) {
  await queryInterface.dropTable('bookings');
  await queryInterface.sequelize.query(
    'DROP TYPE IF EXISTS "enum_bookings_status" CASCADE',
  );
}
