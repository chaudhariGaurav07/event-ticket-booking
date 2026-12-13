
import { Request, Response } from "express";
import mongoose from "mongoose";
import {
  createEvent,
  getAllEvents,
  searchEvents,
  getEventById,
  updateEvent,
  addSeatsToEvent,
  deleteEvent,
} from "../services/event.service";
import {
  createEventSchema,
  updateEventSchema,
  addSeatsSchema,
} from "../validators/event.validator";

export const createEventController = async (
  req: Request,
  res: Response
) => {
  const validation = createEventSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid event details",
      errors: validation.error.flatten(),
    });
  }

  try {
    const event = await createEvent(validation.data);

    return res.status(201).json({
      message: "Event created successfully",
      event,
    });
  } catch (error: any) {
    if (error.message === "EVENT_CODE_EXISTS") {
      return res.status(409).json({
        message: "Event code already exists",
      });
    }

    return res.status(500).json({
      message: "Failed to create event",
    });
  }
};

export const listEventsController = async (
  req: Request,
  res: Response
) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search
        : undefined;
    const includePast = req.query.includePast === "true";

    const events = await getAllEvents(search, includePast);

    return res.status(200).json({ events });
  } catch {
    return res.status(500).json({
      message: "Failed to fetch events",
    });
  }
};

export const searchEventsController = async (
  req: Request,
  res: Response
) => {
  try {
    const queryStr = (value: unknown) =>
      typeof value === "string" && value.trim() ? value.trim() : undefined;

    const parseOptionalNumber = (value: unknown, label: string) => {
      const str = queryStr(value);
      if (str === undefined) return undefined;
      const num = Number(str);
      if (!Number.isFinite(num) || num < 0) {
        throw new Error(`INVALID_${label}`);
      }
      return num;
    };

    const parseOptionalDate = (value: unknown, label: string) => {
      const str = queryStr(value);
      if (str === undefined) return undefined;
      const date = new Date(str);
      if (Number.isNaN(date.getTime())) {
        throw new Error(`INVALID_${label}`);
      }
      return date;
    };

    const minPrice = parseOptionalNumber(req.query.minPrice, "MIN_PRICE");
    const maxPrice = parseOptionalNumber(req.query.maxPrice, "MAX_PRICE");
    const startDate = parseOptionalDate(req.query.startDate, "START_DATE");
    const endDate = parseOptionalDate(req.query.endDate, "END_DATE");

    const events = await searchEvents({
      name: queryStr(req.query.name) || queryStr(req.query.q),
      search: queryStr(req.query.search),
      venue: queryStr(req.query.venue),
      category: queryStr(req.query.category),
      startDate,
      endDate,
      minPrice,
      maxPrice,
      includePast: req.query.includePast === "true",
    });

    return res.status(200).json({ events });
  } catch (error: any) {
    if (error.message?.startsWith("INVALID_")) {
      return res.status(400).json({
        message: "Invalid search filter parameters",
      });
    }

    return res.status(500).json({
      message: "Failed to search events",
    });
  }
};

export const getEventController = async (
  req: Request,
  res: Response
) => {
  const eventId = req.params.id;

  if (typeof eventId !== "string" || !mongoose.isValidObjectId(eventId)) {
    return res.status(400).json({ message: "Invalid event ID" });
  }

  try {
    const event = await getEventById(eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    return res.status(200).json({ event });
  } catch {
    return res.status(500).json({
      message: "Failed to fetch event",
    });
  }
};

export const updateEventController = async (
  req: Request,
  res: Response
) => {
  const eventId = req.params.id;

  if (typeof eventId !== "string" || !mongoose.isValidObjectId(eventId)) {
    return res.status(400).json({ message: "Invalid event ID" });
  }

  const validation = updateEventSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid event details",
      errors: validation.error.flatten(),
    });
  }

  try {
    const event = await updateEvent(
      eventId,
      validation.data
    );

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    return res.status(200).json({
      message: "Event updated successfully",
      event,
    });
  } catch (error: any) {
    if (error.message === "EVENT_CODE_EXISTS") {
      return res.status(409).json({
        message: "Event code already exists",
      });
    }

    if (error.message === "TOTAL_SEATS_BELOW_BOOKED") {
      return res.status(400).json({
        message: "Total seats cannot be less than booked seats",
      });
    }

    return res.status(500).json({
      message: "Failed to update event",
    });
  }
};

export const addSeatsController = async (
  req: Request,
  res: Response
) => {
  const eventId = req.params.id;

  if (typeof eventId !== "string" || !mongoose.isValidObjectId(eventId)) {
    return res.status(400).json({ message: "Invalid event ID" });
  }

  const validation = addSeatsSchema.safeParse(req.body);

  if (!validation.success) {
    return res.status(400).json({
      message: "Invalid seat count",
      errors: validation.error.flatten(),
    });
  }

  try {
    const event = await addSeatsToEvent(eventId, validation.data.seats);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    return res.status(200).json({
      message: "Seats added successfully",
      event,
    });
  } catch {
    return res.status(500).json({
      message: "Failed to add seats",
    });
  }
};

export const deleteEventController = async (
  req: Request,
  res: Response
) => {
  const eventId = req.params.id;

  if (typeof eventId !== "string" || !mongoose.isValidObjectId(eventId)) {
    return res.status(400).json({ message: "Invalid event ID" });
  }

  try {
    const event = await deleteEvent(eventId);

    if (!event) {
      return res.status(404).json({ message: "Event not found" });
    }

    return res.status(200).json({
      message: "Event deleted successfully",
    });
  } catch {
    return res.status(500).json({
      message: "Failed to delete event",
    });
  }
};
