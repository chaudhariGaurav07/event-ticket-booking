import { Request, Response } from "express";
import mongoose from "mongoose";
import { createBookingSchema } from "../validators/booking.validator";
import {
  createBooking,
  getMyBookings,
  cancelBooking,
} from "../services/booking.service";

export const createBookingController = async (req: Request, res: Response) => {
  const eventId = req.params.eventId || req.params.id;

  if (typeof eventId !== "string" || !mongoose.isValidObjectId(eventId)) {
    return res.status(400).json({ message: "Invalid event ID" });
  }

  const parsed = createBookingSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      message: "Invalid booking details",
      errors: parsed.error.flatten(),
    });
  }

  try {
    const userId = req.user!.userId;
    const booking = await createBooking(userId, eventId, parsed.data.tickets);

    return res.status(201).json({
      message: "Tickets booked successfully",
      booking,
    });
  } catch (err: any) {
    switch (err.message) {
      case "EVENT_NOT_FOUND":
        return res.status(404).json({ message: "Event not found" });
      case "EVENT_ALREADY_STARTED":
        return res.status(400).json({ message: "Cannot book a past event" });
      case "INSUFFICIENT_SEATS":
        return res.status(400).json({ message: "Not enough seats available" });
      default:
        return res.status(500).json({ message: "Booking failed" });
    }
  }
};

export const getMyBookingsController = async (req: Request, res: Response) => {
  try {
    const bookings = await getMyBookings(req.user!.userId);
    return res.status(200).json({ bookings });
  } catch {
    return res.status(500).json({ message: "Failed to fetch bookings" });
  }
};

export const cancelBookingController = async (req: Request, res: Response) => {
  const bookingId = req.params.id;

  if (typeof bookingId !== "string" || !mongoose.isValidObjectId(bookingId)) {
    return res.status(400).json({ message: "Invalid booking ID" });
  }

  try {
    const booking = await cancelBooking(bookingId, req.user!.userId);

    return res.status(200).json({
      message: "Booking cancelled successfully",
      booking,
    });
  } catch (err: any) {
    switch (err.message) {
      case "BOOKING_NOT_FOUND":
        return res.status(404).json({ message: "Booking not found" });
      case "BOOKING_ALREADY_CANCELLED":
        return res.status(400).json({ message: "Booking has already been cancelled" });
      case "EVENT_ALREADY_STARTED_OR_NOT_FOUND":
        return res.status(400).json({ message: "Cannot cancel after the event has started" });
      default:
        return res.status(500).json({ message: "Cancellation failed" });
    }
  }
};
