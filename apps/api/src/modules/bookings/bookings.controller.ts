import { Body, Controller, Get, Param, Post, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthGuard } from '../../common/guards/auth.guard.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';
import { BookingsService } from './bookings.service.js';

interface AuthenticatedRequest {
  user?: { id: string };
}

@ApiTags('Bookings')
@Controller()
export class BookingsController {
  constructor(private readonly bookingsService: BookingsService) {}

  // Books tickets for an event for the authenticated user
  @Post('events/:id/book')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Book event tickets' })
  create(
    @Param('id') eventId: string,
    @Body() dto: CreateBookingDto,
    @Req() request: AuthenticatedRequest,
  ) {
    const userId = this.requireUserId(request);
    return this.bookingsService.create(eventId, userId, dto);
  }

  // Lists bookings belonging to the authenticated user
  @Get('bookings/me')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'List my bookings' })
  findMine(@Req() request: AuthenticatedRequest) {
    return this.bookingsService.findMine(this.requireUserId(request));
  }

  // Cancels one booking owned by the authenticated user
  @Post('bookings/:id/cancel')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Cancel a booking' })
  cancel(@Param('id') bookingId: string, @Req() request: AuthenticatedRequest) {
    return this.bookingsService.cancel(bookingId, this.requireUserId(request));
  }

  private requireUserId(request: AuthenticatedRequest): string {
    if (!request.user?.id) {
      throw new UnauthorizedException('Authentication required');
    }
    return request.user.id;
  }
}
