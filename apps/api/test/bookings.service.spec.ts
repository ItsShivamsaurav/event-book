import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BookingsService } from '../src/modules/bookings/bookings.service.js';

describe('BookingsService', () => {
  const sequelize = {
    transaction: vi.fn(async (callback) =>
      callback({ LOCK: { UPDATE: 'UPDATE' } }),
    ),
    literal: vi.fn((value: string) => value),
  };
  const bookingModel = {
    create: vi.fn(),
    findAll: vi.fn(),
    findByPk: vi.fn(),
  };
  const eventModel = {
    findByPk: vi.fn(),
    update: vi.fn(),
    increment: vi.fn(),
  };

  let service: BookingsService;

  beforeEach(() => {
    vi.clearAllMocks();
    eventModel.update.mockResolvedValue([1]);
    service = new BookingsService(
      bookingModel as never,
      eventModel as never,
      sequelize as never,
    );
  });

  // Verifies that a booking stores the quantity and current event ticket price
  it('creates a booking for the authenticated user', async () => {
    const event = {
      id: 'event-1',
      ticketPrice: 49,
      availableSeats: 10,
      update: vi.fn().mockResolvedValue(undefined),
    };
    const booking = {
      id: 'booking-1',
      bookingCode: 'BK-TEST-1',
      eventId: 'event-1',
      userId: 'user-1',
      quantity: 2,
      ticketPrice: 49,
      totalAmount: 98,
      status: 'CONFIRMED',
    };

    eventModel.findByPk.mockResolvedValue(event);
    bookingModel.create.mockResolvedValue(booking);

    await expect(
      service.create('event-1', 'user-1', { quantity: 2 })
    ).resolves.toEqual(booking);
    expect(bookingModel.create).toHaveBeenCalledWith(
      expect.objectContaining({
        eventId: 'event-1',
        userId: 'user-1',
        quantity: 2,
        ticketPrice: 49,
        totalAmount: 98,
        status: 'CONFIRMED',
      }),
      { transaction: expect.anything() },
    );
  });

  // Verifies that booking listing is scoped to the authenticated user
  it('returns the current user bookings', async () => {
    const bookings = [{ id: 'booking-1', userId: 'user-1' }];
    bookingModel.findAll.mockResolvedValue(bookings);

    await expect(service.findMine('user-1')).resolves.toEqual(bookings);
    expect(bookingModel.findAll).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { userId: 'user-1' },
      }),
    );
  });

  // Verifies that cancelling a booking restores the reserved seats
  it('cancels a confirmed booking owned by the user', async () => {
    const update = vi.fn().mockResolvedValue(undefined);
    const booking = {
      id: 'booking-1',
      userId: 'user-1',
      eventId: 'event-1',
      quantity: 2,
      status: 'CONFIRMED',
      update,
    };
    const event = {
      id: 'event-1',
      availableSeats: 8,
      update: vi.fn().mockResolvedValue(undefined),
    };

    bookingModel.findByPk.mockResolvedValue(booking);
    eventModel.findByPk.mockResolvedValue(event);

    await expect(service.cancel('booking-1', 'user-1')).resolves.toEqual(
      booking,
    );
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({ status: 'CANCELLED' }),
      { transaction: expect.anything() },
    );
    expect(eventModel.increment).toHaveBeenCalledWith('availableSeats', {
      by: 2,
      where: { id: 'event-1' },
      transaction: expect.anything(),
    });
  });

  // Verifies that a booking cannot exceed the event availability.
  it('rejects a booking quantity greater than available seats', async () => {
    eventModel.update.mockResolvedValue([0]);
    eventModel.findByPk.mockResolvedValue({
      id: 'event-1',
      ticketPrice: 49,
      availableSeats: 1,
    });

    await expect(
      service.create('event-1', 'user-1', { quantity: 2 }),
    ).rejects.toBeInstanceOf(Error);
  });

  // Verifies that cancellation is rejected for a booking owned by another user
  it('rejects cancelling another user booking', async () => {
    bookingModel.findByPk.mockResolvedValue({
      id: 'booking-1',
      userId: 'other-user',
      status: 'CONFIRMED',
    });

    await expect(service.cancel('booking-1', 'user-1')).rejects.toBeInstanceOf(
      Error,
    );
  });

  // Verifies that an already cancelled booking cannot be cancelled twice
  it('rejects cancelling an already cancelled booking', async () => {
    bookingModel.findByPk.mockResolvedValue({
      id: 'booking-1',
      userId: 'user-1',
      status: 'CANCELLED',
    });

    await expect(service.cancel('booking-1', 'user-1')).rejects.toBeInstanceOf(
      Error,
    );
  });

  // Verifies that a booking for an already completed event cannot be cancelled
  it('rejects cancelling a booking for an already completed event', async () => {
    const update = vi.fn();
    bookingModel.findByPk.mockResolvedValue({
      id: 'booking-1',
      userId: 'user-1',
      eventId: 'event-1',
      quantity: 2,
      status: 'CONFIRMED',
      update,
    });
    eventModel.findByPk.mockResolvedValue({
      id: 'event-1',
      eventDate: new Date(Date.now() - 60_000),
    });

    await expect(service.cancel('booking-1', 'user-1')).rejects.toBeInstanceOf(
      Error,
    );
    expect(update).not.toHaveBeenCalled();
  });
});
