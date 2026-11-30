import { pool } from '../../config/db.js';
import { CreateEventInput, EventRecord } from './event.interface.js';

const EVENT_COLUMNS = `
  id,
  title,
  description,
  category,
  date,
  location,
  total_seats,
  available_seats,
  price,
  organizer_id,
  created_at,
  updated_at
`;

const createEvent = async (
  organizerId: number,
  payload: CreateEventInput
): Promise<EventRecord> => {
  const result = await pool.query<EventRecord>(
    `INSERT INTO events (
       title,
       description,
       category,
       date,
       location,
       total_seats,
       available_seats,
       price,
       organizer_id
     )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
     RETURNING ${EVENT_COLUMNS}`,
    [
      payload.title,
      payload.description,
      payload.category,
      payload.date,
      payload.location,
      payload.total_seats,
      payload.total_seats,
      payload.price,
      organizerId,
    ]
  );

  return result.rows[0];
};

const getAllEvents = async (search?: string): Promise<EventRecord[]> => {
  const trimmedSearch = search?.trim();
  const params: string[] = [];
  let whereClause = '';

  if (trimmedSearch) {
    params.push(`%${trimmedSearch}%`);
    whereClause = 'WHERE title ILIKE $1 OR description ILIKE $1';
  }

  const result = await pool.query<EventRecord>(
    `SELECT ${EVENT_COLUMNS}
     FROM events
     ${whereClause}
     ORDER BY created_at DESC`,
    params
  );

  return result.rows;
};

export const eventService = {
  createEvent,
  getAllEvents,
};
