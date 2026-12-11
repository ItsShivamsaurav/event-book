import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  HasMany,
  Index,
  Length,
  Min,
  Model,
  PrimaryKey,
  Table,
  Unique,
} from 'sequelize-typescript';
import { Booking } from './booking.model.js';
import { User } from './user.model.js';

@Table({ tableName: 'events', underscored: true, timestamps: true })
export class Event extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @Index
  @Unique
  @AllowNull(false)
  @Length({ min: 1, max: 50 })
  @Column(DataType.STRING(50))
  declare eventCode: string;

  @AllowNull(false)
  @Length({ min: 1, max: 200 })
  @Column(DataType.STRING(200))
  declare name: string;

  @AllowNull(true)
  @Column(DataType.TEXT)
  declare description: string | null;

  @Index
  @AllowNull(false)
  @Length({ min: 1, max: 255 })
  @Column(DataType.STRING(255))
  declare venue: string;

  @Index
  @AllowNull(false)
  @Length({ min: 1, max: 100 })
  @Column(DataType.STRING(100))
  declare category: string;

  @Index
  @AllowNull(false)
  @Column(DataType.DATE)
  declare eventDate: Date;

  @AllowNull(false)
  @Column(DataType.DECIMAL(10, 2))
  declare ticketPrice: number;

  @AllowNull(false)
  @Min(1)
  @Column(DataType.INTEGER)
  declare totalSeats: number;

  @AllowNull(false)
  @Min(0)
  @Column(DataType.INTEGER)
  declare availableSeats: number;

  @AllowNull(false)
  @ForeignKey(() => User)
  @Column(DataType.UUID)
  declare createdBy: string;

  @BelongsTo(() => User, 'createdBy')
  declare creator: User;

  @HasMany(() => Booking, 'eventId')
  declare bookings: Booking[];
}
