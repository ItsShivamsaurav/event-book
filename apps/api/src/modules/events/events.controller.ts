import { Body, Controller, Delete, Get, Param, Post, Put, Query, UnauthorizedException,Req, UseGuards, } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { AdminGuard } from '../../common/guards/admin.guard.js';
import { EventsService } from './events.service.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';
import { SearchEventDto } from './dto/search-event.dto.js';
import { AddSeatsDto } from './dto/add-seats.dto.js';

interface AuthenticatedRequest {
  user?: { id: string };
}

@ApiTags('Events')
@Controller('events')
export class EventsController {
  constructor(private readonly eventsService: EventsService) {}

  // Creates an event; protected as an admin operation after authorization is implemented.
  @Post()
  @ApiBearerAuth()
  @UseGuards(AuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Create event' })
  create(@Body() dto: CreateEventDto, @Req() request: AuthenticatedRequest) {
    const userId = this.requireUserId(request);
    return this.eventsService.create(dto, userId);
  }

  // Lists upcoming events for public discovery.
  @Get()
  @ApiOperation({ summary: 'List upcoming events' })
  findUpcoming() {
    return this.eventsService.findUpcoming();
  }

  // Searches events using validated filters.
  @Get('search')
  @ApiOperation({ summary: 'Search events' })
  search(@Query() dto: SearchEventDto) {
    return this.eventsService.search(dto);
  }

  // Lists events created by the authenticated admin
  @Get('mine')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, AdminGuard)
  @ApiOperation({ summary: 'List my events (admin)' })
  findMine(@Req() request: AuthenticatedRequest) {
    return this.eventsService.findMine(this.requireUserId(request));
  }

  // Retrieves details for one event.
  @Get(':id')
  @ApiOperation({ summary: 'Get event details' })
  findOne(@Param('id') id: string) {
    return this.eventsService.findOne(id);
  }

  // Updates an event; protected as an admin operation after authorization is implemented.
  @Put(':id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Update event' })
  update(@Param('id') id: string, @Body() dto: UpdateEventDto, @Req() request: AuthenticatedRequest) {
    const userId = this.requireUserId(request);
    return this.eventsService.update(id, dto, userId);
  }

  // Deletes an event; protected as an admin operation after authorization is implemented.
  @Delete(':id')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Delete event' })
  remove(@Param('id') id: string, @Req() request: AuthenticatedRequest) {
    const userId = this.requireUserId(request);
    return this.eventsService.remove(id, userId);
  }

  // Adds seats to an event; protected as an admin operation after authorization is implemented.
  @Post(':id/add-seats')
  @ApiBearerAuth()
  @UseGuards(AuthGuard, AdminGuard)
  @ApiOperation({ summary: 'Add event seats' })
  addSeats(@Param('id') id: string, @Body() dto: AddSeatsDto, @Req() request: AuthenticatedRequest) {
    const userId = this.requireUserId(request);
    return this.eventsService.addSeats(id, dto, userId);
  }

  private requireUserId(request: AuthenticatedRequest): string {
    if (!request.user?.id) {
      throw new UnauthorizedException('Authentication required');
    }
    return request.user.id;
  }
}
