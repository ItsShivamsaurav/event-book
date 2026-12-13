import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
  InternalServerErrorException,
  HttpException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op, Transaction } from 'sequelize';
import { Sequelize } from 'sequelize-typescript';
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
    private readonly sequelize: Sequelize,
  ) {}

  // Creates a confirmed booking and reduces the event's available seats
  async create(
    eventId: string,
    userId: string,
    dto: CreateBookingDto,
  ): Promise<Booking> {
    try {
      if (!Number.isInteger(dto.quantity) || dto.quantity <= 0) {
        throw new BadRequestException(
          'Booking quantity must be a positive integer',
        );
      }
      return await this.sequelize.transaction(async (transaction: Transaction) => {
        // Do not allow bookings once the event date has passed
        const event = await this.eventModel.findByPk(eventId, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!event) {
          throw new NotFoundException('Event not found');
        }

        const eventDate = new Date(event.eventDate).getTime();
        if (Number.isFinite(eventDate) && eventDate <= Date.now()) {
          throw new BadRequestException(
            'Booking is closed because the event has started or passed',
          );
        }

        // Atomically decrease available seats
        const [affectedRows] = await this.eventModel.update(
          {
            availableSeats: this.sequelize.literal(
              `available_seats - ${dto.quantity}`,
            ),
          },
          {
            where: {
              id: eventId,
              availableSeats: {
                [Op.gte]: dto.quantity,
              },
            },
            transaction,
          },
        );

        // Handle failed seat reservation
        if (affectedRows === 0) {
          const eventExists = await this.eventModel.findByPk(eventId, {
            attributes: ['id'],
            transaction,
          });

          if (!eventExists) {
            throw new NotFoundException('Event not found');
          }

          throw new BadRequestException(
            'Not enough seats available for this booking',
          );
        }

        // Calculate booking amount
        const ticketPrice = Number(event.ticketPrice);

        if (!Number.isFinite(ticketPrice) || ticketPrice < 0) {
          throw new InternalServerErrorException('Invalid event ticket price');
        }

        const totalAmount = ticketPrice * dto.quantity;

        // Create booking
        return await this.bookingModel.create(
          {
            bookingCode: `BK-${randomBytes(6).toString('hex').toUpperCase()}`,
            userId,
            eventId,
            quantity: dto.quantity,
            ticketPrice,
            totalAmount,
            status: BookingStatus.CONFIRMED,
            bookedAt: new Date(),
            cancelledAt: null,
          },
          { transaction },
        );
      });
    } catch (error) {
      // Preserve application exceptions
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Unable to create booking. Please try again later.',
      );
    }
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
    try {
      return await this.sequelize.transaction(async (transaction: Transaction) => {
        // Fetch and lock the booking row
        const booking = await this.bookingModel.findByPk(bookingId, {
          transaction,
          lock: transaction.LOCK.UPDATE,
        });

        if (!booking) {
          throw new NotFoundException('Booking not found');
        }

        // Verify booking ownership
        if (booking.userId !== userId) {
          throw new ForbiddenException(
            'You cannot cancel another user booking',
          );
        }

        // Verify booking status
        if (booking.status === BookingStatus.CANCELLED) {
          throw new BadRequestException('Booking is already cancelled');
        }

        if (booking.status !== BookingStatus.CONFIRMED) {
          throw new BadRequestException(
            'Only confirmed bookings can be cancelled',
          );
        }

        // Prevent cancellation after the event has started or passed
        const event = await this.eventModel.findByPk(booking.eventId, {
          attributes: ['id', 'eventDate'],
          transaction,
        });

        if (!event) {
          throw new InternalServerErrorException(
            'Associated event not found. Cancellation could not be completed.',
          );
        }

        const eventDate = new Date(event.eventDate).getTime();
        if (Number.isFinite(eventDate) && eventDate <= Date.now()) {
          throw new BadRequestException(
            'This event has already completed. Cancellation is not allowed.',
          );
        }

        // Mark booking as cancelled
        await booking.update(
          {
            status: BookingStatus.CANCELLED,
            cancelledAt: new Date(),
          },
          { transaction },
        );

        // Atomically restore available seats
        await this.eventModel.increment('availableSeats', {
          by: booking.quantity,
          where: {
            id: booking.eventId,
          },
          transaction,
        });

        return booking;
      });
    } catch (error) {
      if (error instanceof HttpException) {
        throw error;
      }

      throw new InternalServerErrorException(
        'Unable to cancel booking. Please try again later.',
      );
    }
  }
}
