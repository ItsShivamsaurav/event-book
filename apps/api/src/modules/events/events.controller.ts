import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { AdminGuard } from '../../common/guards/admin.guard.js';
import { EventsService } from './events.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { SearchEventDto } from './dto/search-event.dto.js';
import { AddSeatsDto } from './dto/add-seats.dto.js';

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  // Creates an event; protected as an admin operation after authorization is implemented.
  @Post()
  @UseGuards(AuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Create event (admin, not implemented)' })
  create(@Body() dto: CreateEventDto) {
    return this.eventsService.create(dto);
  }

  // Lists upcoming events for public discovery.
  @Get()
  @ApiOperation({ summary: 'List upcoming events (not implemented)' })
  findUpcoming() {
    return this.eventsService.findUpcoming();
  }

  // Searches events using validated filters.
  @Get('search')
  @ApiOperation({ summary: 'Search events (not implemented)' })
  search(@Query() dto: SearchEventDto) {
    return this.eventsService.search(dto);
  }

  // Retrieves details for one event.
  @Get(':id')
  @ApiOperation({ summary: 'Get event details (not implemented)' })
  findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }

  // Updates an event; protected as an admin operation after authorization is implemented.
  @Put(':id')
  @UseGuards(AuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Update event (admin, not implemented)' })
  update(@Param('id') id: string, @Body() dto: UpdateEventDto) {
    return this.eventsService.update(id, dto);
  }

  // Deletes an event; protected as an admin operation after authorization is implemented.
  @Delete(':id')
  @UseGuards(AuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Delete event (admin, not implemented)' })
  remove(@Param('id') id: string) {
    return this.eventsService.remove(id);
  }

  // Adds seats to an event; protected as an admin operation after authorization is implemented.
  @Post(':id/add-seats')
  @UseGuards(AuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Add event seats (admin, not implemented)' })
  addSeats(@Param('id') id: string, @Body() dto: AddSeatsDto) {
    return this.eventsService.addSeats(id, dto);
  }
}
