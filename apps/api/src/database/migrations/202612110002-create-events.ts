import { DataTypes, QueryInterface } from 'sequelize';

export async function up({
  context: queryInterface,
}: {
  context: QueryInterface;
}) {
  await queryInterface.createTable('events', {
    id: { type: DataTypes.UUID, allowNull: false, primaryKey: true },
    event_code: { type: DataTypes.STRING(50), allowNull: false, unique: true },
    name: { type: DataTypes.STRING(200), allowNull: false },
    description: { type: DataTypes.TEXT, allowNull: true },
    venue: { type: DataTypes.STRING(255), allowNull: false },
    category: { type: DataTypes.STRING(100), allowNull: false },
    event_date: { type: DataTypes.DATE, allowNull: false },
    ticket_price: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
    total_seats: { type: DataTypes.INTEGER, allowNull: false },
    available_seats: { type: DataTypes.INTEGER, allowNull: false },
    created_by: {
      type: DataTypes.UUID,
      allowNull: false,
      references: { model: 'users', key: 'id' },
      onUpdate: 'CASCADE',
      onDelete: 'RESTRICT',
    },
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
  await queryInterface.addIndex('events', ['event_code'], {
    name: 'events_event_code_idx',
    unique: true,
  });
  await queryInterface.addIndex('events', ['event_date'], {
    name: 'events_event_date_idx',
  });
  await queryInterface.addIndex('events', ['category'], {
    name: 'events_category_idx',
  });
  await queryInterface.addIndex('events', ['venue'], {
    name: 'events_venue_idx',
  });
  await queryInterface.sequelize.query(
    'ALTER TABLE "events" ADD CONSTRAINT "events_ticket_price_non_negative" CHECK ("ticket_price" >= 0)',
  );
  await queryInterface.sequelize.query(
    'ALTER TABLE "events" ADD CONSTRAINT "events_total_seats_positive" CHECK ("total_seats" > 0)',
  );
  await queryInterface.sequelize.query(
    'ALTER TABLE "events" ADD CONSTRAINT "events_available_seats_valid" CHECK ("available_seats" >= 0 AND "available_seats" <= "total_seats")',
  );
}

export async function down({
  context: queryInterface,
}: {
  context: QueryInterface;
}) {
  await queryInterface.dropTable('events');
}
