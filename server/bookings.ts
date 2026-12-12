import type { Booking } from '../shared/booking.ts';
import { store } from './store.ts';
import { HttpError } from './http.ts';
import { MAX_SEATS_PER_BOOKING } from '../shared/slots.ts';
import { randomUUID } from 'node:crypto';
import { getFreeSeats } from '../shared/availability.ts';

// Чтение уже работает. Параметр url понадобится только для бонуса Д1.
export async function listBookings(url: URL): Promise<Booking[]> {
  const slots = url.searchParams.getAll('slot');
  const slot = url.searchParams.get('slot');

  if (slots.length > 1 || (slot !== null && slot !== 'morning' && slot !== 'evening')) {
    throw new HttpError(400, 'INVALID_FILTER', 'Некорректный параметр slot.');
  }

  const bookings = await store.list();

  if (slot === null) {
    return bookings;
  }

  return bookings.filter(booking => booking.slot === slot);
}

// HW-Б2: создание заявки. Тело запроса — недоверенный unknown.
// Проверьте поля и свободные места сеанса; запись выполняет store.edit.
export async function createBooking(body: unknown): Promise<Booking> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'INVALID_INPUT', 'Ожидается объект с данными заявки.');
  }

  const { name, seats, slot } = body as Record<string, unknown>;

  if (typeof name !== 'string' || name.trim() === '') {
    throw new HttpError(400, 'INVALID_INPUT', 'Укажите имя.');
  }

  if (typeof seats !== 'number' || !Number.isInteger(seats) || seats < 1 || seats > MAX_SEATS_PER_BOOKING) {
    throw new HttpError(400, 'INVALID_INPUT', `Количество участников должно быть целым числом от 1 до ${MAX_SEATS_PER_BOOKING}.`);
  }

  if (slot !== 'morning' && slot !== 'evening') {
    throw new HttpError(400, 'INVALID_INPUT', 'Укажите корректный сеанс.');
  }

  return store.edit((draft) => {
    const available = getFreeSeats(draft, slot);

    if (seats > available) {
      throw new HttpError(409, 'NOT_ENOUGH_SEATS', 'Недостаточно свободных мест.');
    }

    const booking: Booking = {
      id: randomUUID(),
      name: name.trim(),
      seats,
      slot,
      status: 'new',
      source: 'web',
    };

    draft.push(booking);
    return booking;
  });
}

// HW-Б3: отмена заявки и повтор отмены.
export async function cancelBooking(id: string, body: unknown): Promise<Booking> {
  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    throw new HttpError(400, 'INVALID_CANCEL', 'Некорректные данные отмены.');
  }

  const { status } = body as Record<string, unknown>;

  if (status !== 'cancelled') {
    throw new HttpError(400, 'INVALID_CANCEL', 'Допустимый статус отмены - cancelled.');
  }

  return store.edit((draft) => {
    const booking = draft.find(item => item.id === id);

    if (!booking) {
      throw new HttpError(404, 'NOT_FOUND', 'Заявка не найдена.');
    }

    if (booking.status === 'cancelled') {
      return booking;
    }

    booking.status = 'cancelled';

    return booking;
  });
}
