import {
  AllowNull,
  Column,
  DataType,
  Default,
  HasMany,
  Index,
  IsEmail,
  Length,
  Model,
  PrimaryKey,
  Table,
  Unique,
} from 'sequelize-typescript';
import { Booking } from './booking.model.js';
import { Event } from './event.model.js';

export enum UserRole {
  USER = 'USER',
  ADMIN = 'ADMIN',
}

@Table({ tableName: 'users', underscored: true, timestamps: true })
export class User extends Model {
  @PrimaryKey
  @Default(DataType.UUIDV4)
  @Column(DataType.UUID)
  declare id: string;

  @AllowNull(false)
  @Length({ min: 1, max: 100 })
  @Column(DataType.STRING(100))
  declare name: string;

  @Index
  @Unique
  @AllowNull(false)
  @IsEmail
  @Length({ max: 255 })
  @Column(DataType.STRING(255))
  declare email: string;

  @AllowNull(false)
  @Length({ max: 255 })
  @Column(DataType.STRING(255))
  declare password: string;

  @AllowNull(false)
  @Default(UserRole.USER)
  @Column(DataType.ENUM(...Object.values(UserRole)))
  declare role: UserRole;

  @AllowNull(false)
  @Default(true)
  @Column(DataType.BOOLEAN)
  declare isActive: boolean;

  @HasMany(() => Booking, 'userId')
  declare bookings: Booking[];

  @HasMany(() => Event, 'createdBy')
  declare createdEvents: Event[];
}
