import { Injectable, NotImplementedException } from '@nestjs/common';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { SearchEventDto } from './dto/search-event.dto.js';
import { AddSeatsDto } from './dto/add-seats.dto.js';

@Injectable()
export class EventsService {
  // TODO: Persist a new event after admin authorization is implemented.
  create(_dto: CreateEventDto): never {
    throw new NotImplementedException('Create event is not implemented yet');
  }

  // TODO: Query and return upcoming events in the event-management phase.
  findUpcoming(): never {
    throw new NotImplementedException(
      'Upcoming events are not implemented yet',
    );
  }

  // TODO: Apply the supported search and filter criteria in a future phase.
  search(_dto: SearchEventDto): never {
    throw new NotImplementedException('Event search is not implemented yet');
  }

  // TODO: Load event details and available seat data.
  findOne(_id: string): never {
    throw new NotImplementedException('Event details are not implemented yet');
  }

  // TODO: Validate and update an existing event.
  update(_id: string, _dto: UpdateEventDto): never {
    throw new NotImplementedException('Update event is not implemented yet');
  }

  // TODO: Remove or archive an existing event.
  remove(_id: string): never {
    throw new NotImplementedException('Delete event is not implemented yet');
  }

  // TODO: Increase event inventory through a future seat-management workflow.
  addSeats(_id: string, _dto: AddSeatsDto): never {
    throw new NotImplementedException('Adding seats is not implemented yet');
  }
}
