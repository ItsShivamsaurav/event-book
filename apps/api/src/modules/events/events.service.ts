import { BadRequestException, ForbiddenException, HttpException, Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/sequelize';
import { Op } from 'sequelize';
import { randomBytes } from 'node:crypto';
import { Event } from '../../database/models/event.model.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { SearchEventDto } from './dto/search-event.dto.js';
import { AddSeatsDto } from './dto/add-seats.dto.js';

@Injectable()
export class EventsService {
  constructor(
    @InjectModel(Event)
    private readonly eventModel: typeof Event,
  ) {}

  // Creates an event and initializes its available seat inventory
  async create(dto: CreateEventDto, createdBy?: string): Promise<Event> {
    try {
      const eventCode = `EVT-${randomBytes(4).toString('hex').toUpperCase()}`;
      const values: Record<string, unknown> = {
        eventCode,
        name: dto.name,
        description: dto.description,
        venue: dto.venue,
        category: dto.category,
        eventDate: new Date(dto.startDate),
        ticketPrice: dto.price,
        totalSeats: dto.totalSeats,
        availableSeats: dto.totalSeats,
      };

      if (createdBy) values.createdBy = createdBy;

      return await this.eventModel.create(values);
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to create event');
    }
  }

  // Returns events scheduled from the current time in ascending date order
  async findUpcoming(): Promise<Event[]> {
    try {
      return await this.eventModel.findAll({
        where: { eventDate: { [Op.gte]: new Date() } },
        order: [['eventDate', 'ASC']],
      });
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to fetch upcoming events');
    }
  }

  // Searches events using optional name, venue, category, date, and price filters
  async search(dto: SearchEventDto): Promise<Event[]> {
    try {
      const where: Record<string | symbol, unknown> = {};

      if (dto.name) where.name = { [Op.iLike]: `%${dto.name}%` };
      if (dto.venue) where.venue = { [Op.iLike]: `%${dto.venue}%` };
      if (dto.category) where.category = dto.category;

      if (dto.startDate || dto.endDate) {
        const dateRange: Record<symbol, Date> = {};
        if (dto.startDate) dateRange[Op.gte] = new Date(dto.startDate);
        if (dto.endDate) dateRange[Op.lte] = new Date(dto.endDate);
        where.eventDate = dateRange;
      }

      if (dto.minPrice !== undefined || dto.maxPrice !== undefined) {
        const priceRange: Record<symbol, number> = {};
        if (dto.minPrice !== undefined) priceRange[Op.gte] = dto.minPrice;
        if (dto.maxPrice !== undefined) priceRange[Op.lte] = dto.maxPrice;
        where.ticketPrice = priceRange;
      }

      return await this.eventModel.findAll({
        where,
        order: [['eventDate', 'ASC']],
      });
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to search events');
    }
  }

  // Loads one event and returns a not-found error when it does not exist
  async findOne(id: string): Promise<Event> {
    try {
      const event = await this.eventModel.findByPk(id);
      if (!event) throw new NotFoundException('Event not found');
      return event;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to retrieve event');
    }
  }

  // Updates the supplied fields on an existing event
  async update(id: string, dto: UpdateEventDto, userId: string): Promise<Event> {
    try {
      const event = await this.findOne(id);
      this.requireOwnership(event, userId);
      const values: Record<string, unknown> = {};

      if (dto.name !== undefined) values.name = dto.name;
      if (dto.description !== undefined) values.description = dto.description;
      if (dto.venue !== undefined) values.venue = dto.venue;
      if (dto.category !== undefined) values.category = dto.category;
      if (dto.startDate !== undefined) values.eventDate = new Date(dto.startDate);
      if (dto.price !== undefined) values.ticketPrice = dto.price;

      if (dto.totalSeats !== undefined) {
        const bookedSeats = event.totalSeats - event.availableSeats;
        values.totalSeats = dto.totalSeats;
        values.availableSeats = dto.totalSeats - bookedSeats;
        if (Number(values.availableSeats) < 0) {
          throw new BadRequestException('Event capacity cannot be less than booked seats');
        }
      }

      await event.update(values);
      return event;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to update event');
    }
  }

  // Deletes an existing event
  async remove(id: string, userId: string): Promise<void> {
    try {
      const event = await this.findOne(id);
      this.requireOwnership(event, userId);
      await event.destroy();
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to delete event');
    }
  }

  // Adds seats while preserving all currently booked seats
  async addSeats(id: string, dto: AddSeatsDto, userId: string): Promise<Event> {
    try {
      const event = await this.findOne(id);
      this.requireOwnership(event, userId);
      await event.update({
        totalSeats: event.totalSeats + dto.quantity,
        availableSeats: event.availableSeats + dto.quantity,
      });
      return event;
    } catch (error) {
      if (error instanceof HttpException) throw error;
      throw new InternalServerErrorException('Failed to add seats');
    }
  }

  // Returns events created by the admin, ordered by date
  async findMine(createdBy: string): Promise<Event[]> {
    return this.eventModel.findAll({
      where: { createdBy },
      order: [['eventDate', 'ASC']],
    });
  }

  // Throws a forbidden error if the event does not belong to the user
  private requireOwnership(event: Event, userId: string): void {
    if (event.createdBy !== userId) {
      throw new ForbiddenException('You can manage only events you created');
    }
  }
}
