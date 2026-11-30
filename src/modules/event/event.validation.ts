import { z } from 'zod';

export const createEventSchema = z.object({
  body: z.object({
    title: z
      .string({ required_error: 'Title is required' })
      .trim()
      .min(1, 'Title cannot be empty'),
    description: z
      .string({ required_error: 'Description is required' })
      .trim()
      .min(1, 'Description cannot be empty'),
    category: z
      .string({ required_error: 'Category is required' })
      .trim()
      .min(1, 'Category cannot be empty'),
    date: z
      .string({ required_error: 'Date is required' })
      .refine((value) => !Number.isNaN(Date.parse(value)), {
        message: 'Date must be a valid ISO date string',
      }),
    location: z
      .string({ required_error: 'Location is required' })
      .trim()
      .min(1, 'Location cannot be empty'),
    total_seats: z
      .number({ required_error: 'Total seats is required' })
      .int('Total seats must be an integer')
      .positive('Total seats must be greater than 0'),
    price: z
      .number({ required_error: 'Price is required' })
      .min(0, 'Price must be 0 or greater'),
  }),
});

export const getEventsQuerySchema = z.object({
  query: z.object({
    search: z.string().optional(),
  }),
});
