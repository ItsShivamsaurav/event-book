import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { BookingsService } from './bookings.service.js';

@ApiTags('Bookings')
@Controller()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  // Books tickets for an event after authentication is implemented.
  @Post('events/:id/book')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Book event tickets (not implemented)' })
  create(@Param('id') eventId: string, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(eventId, dto);
  }

  // Lists bookings belonging to the authenticated user.
  @Get('bookings/me')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'List my bookings (not implemented)' })
  findMine() {
    return this.bookingsService.findMine();
  }

  // Cancels one booking owned by the authenticated user.
  @Post('bookings/:id/cancel')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Cancel a booking (not implemented)' })
  cancel(@Param('id') bookingId: string) {
    return this.bookingsService.cancel(bookingId);
  }
}
