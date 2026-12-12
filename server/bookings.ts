import type { Booking } from '../shared/booking.ts';
import { store } from './store.ts';
import { HttpError } from './http.ts';
import { MAX_SEATS_PER_BOOKING } from '../shared/slots.ts';

// Чтение уже работает. Параметр url понадобится только для бонуса Д1.
export async function listBookings(_url: URL): Promise<Booking[]> {
  return store.list();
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

  throw new HttpError(501, 'NOT_IMPLEMENTED', 'Создание заявки пока не реализовано.');
}

// HW-Б3: отмена заявки и повтор отмены.
export async function cancelBooking(_id: string, _body: unknown): Promise<Booking> {
  throw new HttpError(501, 'NOT_IMPLEMENTED', 'Отмена заявки пока не реализована.');
}
