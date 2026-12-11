import { Injectable, NotImplementedException } from '@nestjs/common';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  // TODO: Reserve seats and create a booking for the authenticated user.
  create(_eventId: string, _dto: CreateBookingDto): never {
    throw new NotImplementedException('Booking tickets is not implemented yet');
  }

  // TODO: Retrieve bookings owned by the authenticated user.
  findMine(): never {
    throw new NotImplementedException(
      'Listing personal bookings is not implemented yet',
    );
  }

  // TODO: Cancel only the authenticated user's eligible booking.
  cancel(_bookingId: string): never {
    throw new NotImplementedException(
      'Cancelling a booking is not implemented yet',
    );
  }
}
