import type { Booking, Slot } from './booking.ts';
import { SLOT_CAPACITY } from './slots.ts';

export function countTakenSeats(bookings: Booking[], slot: Slot): number {
    return bookings
        .filter(booking => booking.slot === slot && booking.status !== 'cancelled')
        .reduce((sum, booking) => sum + booking.seats, 0);
}

export function getFreeSeats(bookings: Booking[], slot: Slot): number {
    return SLOT_CAPACITY[slot] - countTakenSeats(bookings, slot);
}
