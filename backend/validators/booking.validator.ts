import { z } from "zod";

export const createBookingSchema = z.object({
  tickets: z.number().int().min(1),
});