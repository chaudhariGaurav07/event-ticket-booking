
import { z } from "zod";

const eventFields = {
  title: z.string().trim().min(3).max(100),
  eventCode: z
    .string()
    .trim()
    .min(3)
    .max(30)
    .regex(/^[A-Za-z0-9-]+$/)
    .transform((value) => value.toUpperCase()),
  description: z.string().trim().min(5).max(2000),
  category: z
    .string()
    .trim()
    .min(2)
    .max(50)
    .transform((value) => value.toLowerCase())
    .optional()
    .default("general"),
  date: z.coerce.date(),
  venue: z.string().trim().min(2).max(150),
  totalSeats: z.number().int().min(1),
  ticketPrice: z.number().min(0),
};

export const createEventSchema=z.object(eventFields);

export const updateEventSchema=z
  .object({
    title: eventFields.title.optional(),
    eventCode: eventFields.eventCode.optional(),
    description: eventFields.description.optional(),
    category: z
      .string()
      .trim()
      .min(2)
      .max(50)
      .transform((value) => value.toLowerCase())
      .optional(),
    date: eventFields.date.optional(),
    venue: eventFields.venue.optional(),
    totalSeats: eventFields.totalSeats.optional(),
    ticketPrice: eventFields.ticketPrice.optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field is required",
  });

export const addSeatsSchema = z.object({
  seats: z.number().int().min(1),
});
