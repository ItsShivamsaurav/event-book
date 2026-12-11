import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { randomBytes } from 'node:crypto';
import { Booking, BookingStatus } from '../../database/models/booking.model.js';
import { Event } from '../../database/models/event.model.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(
    @InjectModel(Booking)
    private readonly bookingModel: typeof Booking,
    @InjectModel(Event)
    private readonly eventModel: typeof Event,
  ) {}

  // Creates a confirmed booking and reduces the event's available seats
  async create(
    eventId: string,
    userId: string,
    dto: CreateBookingDto,
  ): Promise<Booking> {
    const event = await this.eventModel.findByPk(eventId);
    if (!event) throw new NotFoundException('Event not found');

    if (dto.quantity > event.availableSeats) {
      throw new BadRequestException('Not enough seats available');
    }

    const ticketPrice = Number(event.ticketPrice);
    const totalAmount = ticketPrice * dto.quantity;
    const bookingCode = `BK-${randomBytes(6).toString('hex').toUpperCase()}`;

    const booking = await this.bookingModel.create({
      bookingCode,
      userId,
      eventId,
      quantity: dto.quantity,
      ticketPrice,
      totalAmount,
      status: BookingStatus.CONFIRMED,
      bookedAt: new Date(),
      cancelledAt: null,
    });

    await event.update({
      availableSeats: event.availableSeats - dto.quantity,
    });

    return booking;
  }

  // Lists all bookings belonging to the authenticated user
  async findMine(userId: string): Promise<Booking[]> {
    return this.bookingModel.findAll({
      where: { userId },
      include: [Event],
      order: [['bookedAt', 'DESC']],
    });
  }

  // Cancels a confirmed booking owned by the user and restores its seats
  async cancel(bookingId: string, userId: string): Promise<Booking> {
    const booking = await this.bookingModel.findByPk(bookingId);
    if (!booking) throw new NotFoundException('Booking not found');

    if (booking.userId !== userId) {
      throw new ForbiddenException('You cannot cancel another user booking');
    }

    if (booking.status === BookingStatus.CANCELLED) {
      throw new BadRequestException('Booking is already cancelled');
    }

    await booking.update({
      status: BookingStatus.CANCELLED,
      cancelledAt: new Date(),
    });

    const event = await this.eventModel.findByPk(booking.eventId);
    if (event) {
      await event.update({
        availableSeats: event.availableSeats + booking.quantity,
      });
    }

    return booking;
  }
}
