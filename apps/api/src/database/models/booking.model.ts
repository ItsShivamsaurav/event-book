import {
  AllowNull,
  BelongsTo,
  Column,
  DataType,
  Default,
  ForeignKey,
  Index,
  Min,
  Model,
  PrimaryKey,
  Table,
  Unique,
} from 'sequelize-typescript';
import { Event } from './event.model.js';
import { User } from './user.model.js';

export enum BookingStatus {
  CONFIRMED = 'CONFIRMED',
  CANCELLED = 'CANCELLED',
}

@Table({ tableName: 'bookings', underscored: true, timestamps: true })
export class Booking extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @Index
  @Unique
  @AllowNull(false)
  @Column(DataType.STRING(50))
  declare bookingCode: string;

  @Index
  @AllowNull(false)
  @ForeignKey(() => User)
  @Column(DataType.UUID)
  declare userId: string;

  @Index
  @AllowNull(false)
  @ForeignKey(() => Event)
  @Column(DataType.UUID)
  declare eventId: string;

  @AllowNull(false)
  @Min(1)
  @Column(DataType.INTEGER)
  declare quantity: number;

  @AllowNull(false)
  @Min(0)
  @Column(DataType.DECIMAL(10, 2))
  declare ticketPrice: number;

  @AllowNull(false)
  @Min(0)
  @Column(DataType.DECIMAL(10, 2))
  declare totalAmount: number;

  @Index
  @AllowNull(false)
  @Default(BookingStatus.CONFIRMED)
  @Column(DataType.ENUM(...Object.values(BookingStatus)))
  declare status: BookingStatus;

  @AllowNull(false)
  @Default(DataType.NOW)
  @Column(DataType.DATE)
  declare bookedAt: Date;

  @AllowNull(true)
  @Column(DataType.DATE)
  declare cancelledAt: Date | null;

  @BelongsTo(() => User, 'userId')
  declare user: User;

  @BelongsTo(() => Event, 'eventId')
  declare event: Event;
}
