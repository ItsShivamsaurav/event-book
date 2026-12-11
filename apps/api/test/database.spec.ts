import { BookingStatus } from '../src/database/models/booking.model.js';
import { UserRole } from '../src/database/models/user.model.js';

describe('Database constants', () => {
  it('defines supported user roles', () => {
    expect(UserRole.ADMIN).toBe('ADMIN');
    expect(UserRole.USER).toBe('USER');
  });

  it('defines supported booking statuses', () => {
    expect(BookingStatus.CONFIRMED).toBe('CONFIRMED');
    expect(BookingStatus.CANCELLED).toBe('CANCELLED');
  });
});
