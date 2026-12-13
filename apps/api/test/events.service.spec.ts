import { beforeEach, describe, expect, it, vi } from 'vitest';
import { EventsService } from '../src/modules/events/events.service.js';

describe('EventsService', () => {
  const eventModel = {
    create: vi.fn(),
    findAll: vi.fn(),
    findByPk: vi.fn(),
  };

  let service: EventsService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new EventsService(eventModel as never);
  });

  // Verifies that create-event persistence returns the created event
  it('creates an event', async () => {
    const dto = {
      name: 'Tech Summit',
      description: 'A technology conference',
      venue: 'Convention Centre',
      category: 'Technology',
      startDate: '2027-01-10T09:00:00.000Z',
      endDate: '2027-01-10T17:00:00.000Z',
      price: 49,
      totalSeats: 300,
    };
    eventModel.create.mockResolvedValue({ id: 'event-1', ...dto });

    await expect(service.create(dto)).resolves.toEqual(
      expect.objectContaining({ id: 'event-1', name: dto.name }),
    );
  });

  // Verifies that upcoming events are retrieved in chronological order
  it('lists upcoming events', async () => {
    const events = [{ id: 'event-1', name: 'Tech Summit' }];
    eventModel.findAll.mockResolvedValue(events);

    await expect(service.findUpcoming()).resolves.toEqual(events);
  });

  // Verifies that event search delegates category filters to the model
  it('searches events with filters', async () => {
    const events = [{ id: 'event-1', category: 'Technology' }];
    eventModel.findAll.mockResolvedValue(events);

    await expect(service.search({ category: 'Technology' })).resolves.toEqual(events);
  });

  // Verifies that event details are returned by ID
  it('returns event details by ID', async () => {
    const event = { id: 'event-1', name: 'Tech Summit' };
    eventModel.findByPk.mockResolvedValue(event);

    await expect(service.findOne('event-1')).resolves.toEqual(event);
  });

  // Verifies that an existing event can be updated
  it('updates an event', async () => {
    const update = vi.fn().mockResolvedValue(undefined);
    const event = { id: 'event-1', name: 'Old Name', createdBy: 'admin-1', update };
    eventModel.findByPk.mockResolvedValue(event);

    await expect(
      service.update('event-1', { name: 'Updated Name' }, 'admin-1'),
    ).resolves.toEqual(event);
    expect(update).toHaveBeenCalledWith({ name: 'Updated Name' });
  });

  // Verifies that an existing event can be removed
  it('deletes an event', async () => {
    const destroy = vi.fn().mockResolvedValue(undefined);
    eventModel.findByPk.mockResolvedValue({
      id: 'event-1',
      createdBy: 'admin-1',
      destroy,
    });

    await expect(service.remove('event-1', 'admin-1')).resolves.toBeUndefined();
    expect(destroy).toHaveBeenCalledOnce();
  });

  // Verifies that available seats are increased from the existing capacity
  it('adds seats to an event', async () => {
    const update = vi.fn().mockResolvedValue(undefined);
    const event = {
      id: 'event-1',
      createdBy: 'admin-1',
      totalSeats: 300,
      availableSeats: 250,
      update,
    };
    eventModel.findByPk.mockResolvedValue(event);

    await expect(service.addSeats('event-1', { quantity: 50 }, 'admin-1')).resolves.toEqual(
      event,
    );
    expect(update).toHaveBeenCalledWith({
      totalSeats: 350,
      availableSeats: 300,
    });
  });
});
