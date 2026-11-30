import { Request, Response } from 'express';
import { AppError } from '../../utils/AppError.js';
import { sendResponse } from '../../utils/sendResponse.js';
import { CreateEventInput } from './event.interface.js';
import { eventService } from './event.service.js';

const createEvent = async (req: Request, res: Response): Promise<void> => {
  if (!req.user) {
    throw new AppError('Unauthorized: authentication required', 401);
  }

  const payload = req.body as CreateEventInput;
  const event = await eventService.createEvent(req.user.id, payload);

  sendResponse(res, 201, 'Event created successfully', event);
};

const getAllEvents = async (req: Request, res: Response): Promise<void> => {
  const search =
    typeof req.query.search === 'string' ? req.query.search : undefined;
  const events = await eventService.getAllEvents(search);

  sendResponse(res, 200, 'Events retrieved successfully', events);
};

export const eventController = {
  createEvent,
  getAllEvents,
};
