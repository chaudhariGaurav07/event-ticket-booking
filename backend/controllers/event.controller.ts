
import { Request, Response } from "express";
import mongoose from "mongoose";
import {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
} from "../services/event.service";
import {
  createEventSchema,
  updateEventSchema,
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

    const events = await getAllEvents(search);

    return res.status(200).json({ events });
  } catch {
    return res.status(500).json({
      message: "Failed to fetch events",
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
